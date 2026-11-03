import { EventEmitter } from 'events';
import { db } from '../db/index.js';
import { Order, LookupRequest, CreateOrderRequest, OrderStatus, TimelineCheckpoint, TimelineEvent } from '../types.js';

export class OrderNotFoundError extends Error {
  constructor(public orderId: string) {
    super(`Order with ID "${orderId}" was not found.`);
    this.name = 'OrderNotFoundError';
  }
}

export class OrderVerificationError extends Error {
  constructor(message = 'Verification details do not match our records for this order.') {
    super(message);
    this.name = 'OrderVerificationError';
  }
}

export class ValidationError extends Error {
  constructor(public details: Record<string, string>) {
    super('Validation failed.');
    this.name = 'ValidationError';
  }
}

// Global Event Emitter for live real-time Server-Sent Events (SSE)
export const orderEventEmitter = new EventEmitter();
orderEventEmitter.setMaxListeners(100);

const ORDER_STAGES: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'dispatched', 'delivered'];

export const orderService = {
  normalizePhone(phone: string): string {
    return phone.replace(/\D/g, '');
  },

  normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  },

  normalizeOrderId(orderId: string): string {
    return orderId.trim().toUpperCase();
  },

  verifyCustomer(order: Order, verificationValue: string, verificationType?: string): boolean {
    const val = verificationValue.trim();
    if (!val) return false;

    const valLower = val.toLowerCase();
    const valDigits = this.normalizePhone(val);

    const customerEmail = this.normalizeEmail(order.customer.email);
    const customerPhoneDigits = this.normalizePhone(order.customer.phone);
    const customerPostalCode = order.customer.address.postalCode.trim().toLowerCase();

    if (verificationType === 'email') {
      return valLower === customerEmail;
    }
    if (verificationType === 'phone') {
      return valDigits.length >= 4 && (customerPhoneDigits.endsWith(valDigits) || customerPhoneDigits === valDigits);
    }
    if (verificationType === 'postalCode') {
      return valLower === customerPostalCode;
    }

    if (valLower === customerEmail) return true;
    if (valDigits.length >= 4 && (customerPhoneDigits === valDigits || customerPhoneDigits.endsWith(valDigits))) {
      return true;
    }
    if (valLower === customerPostalCode) return true;

    return false;
  },

  async lookupOrder(req: LookupRequest): Promise<Order> {
    const orderId = this.normalizeOrderId(req.orderId);
    const verificationValue = req.verificationValue.trim();

    if (!orderId) {
      throw new ValidationError({ orderId: 'Order ID is required.' });
    }
    if (!verificationValue) {
      throw new ValidationError({ verificationValue: 'Verification value (Email, Phone, or ZIP) is required.' });
    }

    const order = await db.getOrderById(orderId);
    if (!order) {
      throw new OrderNotFoundError(orderId);
    }

    const isVerified = this.verifyCustomer(order, verificationValue, req.verificationType);
    if (!isVerified) {
      throw new OrderVerificationError(
        'The verification details provided do not match the contact information for this order. Please check your email or phone number.'
      );
    }

    return order;
  },

  async getOrder(orderId: string): Promise<Order | null> {
    return db.getOrderById(this.normalizeOrderId(orderId));
  },

  async getDemoOrders() {
    return db.getAllDemoSummaries();
  },

  /**
   * Dynamically advances order to next milestone in lifecycle
   */
  async advanceOrderStage(orderId: string): Promise<Order> {
    const order = await db.getOrderById(this.normalizeOrderId(orderId));
    if (!order) throw new OrderNotFoundError(orderId);

    if (order.status === 'cancelled') {
      throw new ValidationError({ status: 'Cannot advance a cancelled order.' });
    }
    if (order.status === 'delivered') {
      // Already at final stage, return as is
      return order;
    }

    const currentIndex = ORDER_STAGES.indexOf(order.status);
    const nextIndex = Math.min(currentIndex + 1, ORDER_STAGES.length - 1);
    const nextStage = ORDER_STAGES[nextIndex];

    return this.updateOrderStatus(order.id, nextStage);
  },

  /**
   * Sets order status dynamically and synchronizes timeline checkpoints & activity logs
   */
  async updateOrderStatus(orderId: string, newStatus: OrderStatus, customNote?: string, location?: string): Promise<Order> {
    const order = await db.getOrderById(this.normalizeOrderId(orderId));
    if (!order) throw new OrderNotFoundError(orderId);

    const nowIso = new Date().toISOString();
    order.status = newStatus;

    if (newStatus === 'cancelled') {
      // Mark cancelled
      order.notes = customNote || 'Order was cancelled by customer request.';
      const cancelEvent: TimelineEvent = {
        id: `act-${Date.now()}`,
        timestamp: nowIso,
        title: 'Order Cancelled',
        description: customNote || 'Order cancellation processed and payment refund initiated.',
      };
      order.activityLog.unshift(cancelEvent);
      const saved = await db.saveOrder(order);
      orderEventEmitter.emit(`order_${saved.id}`, saved);
      return saved;
    }

    const targetIndex = ORDER_STAGES.indexOf(newStatus);

    // Recompute timeline checkpoints
    const updatedTimeline: TimelineCheckpoint[] = order.timeline.map((checkpoint) => {
      const stageIdx = ORDER_STAGES.indexOf(checkpoint.stage);

      if (stageIdx < targetIndex) {
        return {
          ...checkpoint,
          status: 'completed',
          timestamp: checkpoint.timestamp || nowIso,
        };
      } else if (stageIdx === targetIndex) {
        return {
          ...checkpoint,
          status: (newStatus === 'delivered' ? 'completed' : 'current') as any,
          timestamp: nowIso,
        };
      } else {
        return {
          ...checkpoint,
          status: 'upcoming',
          timestamp: null,
        };
      }
    });

    order.timeline = updatedTimeline;

    // Dynamically update courier details based on stage
    if (newStatus === 'dispatched') {
      if (!order.delivery.driver) {
        order.delivery.driver = {
          name: 'Michael Torres',
          phone: '+1 (555) 349-2104',
          photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
          vehicle: 'Mercedes Sprinter Van',
          plate: 'NY-K8920',
          rating: 4.96,
          stopsAway: 3,
          currentLocationName: location || 'Midtown Distribution Route',
        };
      }
    } else if (newStatus === 'delivered') {
      order.delivery.actualDelivery = nowIso;
      if (order.delivery.driver) {
        order.delivery.driver.stopsAway = 0;
        order.delivery.driver.currentLocationName = 'Delivered to Customer Doorstep';
      }
      if (!order.delivery.proofOfDelivery) {
        order.delivery.proofOfDelivery = {
          deliveredAt: nowIso,
          recipientName: `${order.customer.name} (Direct Hand-off)`,
          location: 'Front Door / Secured Reception',
          carrierConfirmationCode: `DKN-POD-${Math.floor(100000 + Math.random() * 900000)}`,
          photoUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&auto=format&fit=crop&q=80',
          signatureName: `${order.customer.name} (e-verified)`,
        };
      }
    }

    // Append a new real-time activity log event
    const stageTitles: Record<OrderStatus, string> = {
      pending: 'Order Received & Pending Verification',
      confirmed: 'Payment Authorized & Order Confirmed',
      preparing: 'Fulfillment In Progress: Items Packed',
      dispatched: 'Dispatched with Courier for Transit',
      delivered: 'Package Delivered Successfully',
      cancelled: 'Order Cancelled',
    };

    const newEvent: TimelineEvent = {
      id: `act-${Date.now()}`,
      timestamp: nowIso,
      title: stageTitles[newStatus] || `Status updated to ${newStatus}`,
      description: customNote || `Order milestone updated to ${newStatus.toUpperCase()} via real-time tracking engine.`,
      location: location || (newStatus === 'dispatched' ? 'En Route to Destination' : undefined),
    };

    order.activityLog.unshift(newEvent);

    const saved = await db.saveOrder(order);
    orderEventEmitter.emit(`order_${saved.id}`, saved);
    return saved;
  },

  /**
   * Updates customer delivery notes dynamically
   */
  async updateDeliveryInstructions(orderId: string, instructions: string): Promise<Order> {
    const order = await db.getOrderById(this.normalizeOrderId(orderId));
    if (!order) throw new OrderNotFoundError(orderId);

    order.delivery.deliveryInstructions = instructions.trim();
    const saved = await db.saveOrder(order);
    orderEventEmitter.emit(`order_${saved.id}`, saved);
    return saved;
  },

  /**
   * Cancels order if permissible
   */
  async cancelOrder(orderId: string, reason?: string): Promise<Order> {
    const order = await db.getOrderById(this.normalizeOrderId(orderId));
    if (!order) throw new OrderNotFoundError(orderId);

    if (order.status === 'dispatched' || order.status === 'delivered') {
      throw new ValidationError({
        status: `Orders that are already ${order.status} cannot be cancelled online. Please contact customer support.`,
      });
    }

    return this.updateOrderStatus(order.id, 'cancelled', reason || 'Cancelled by customer.');
  },

  /**
   * Records customer delivery feedback and driver rating
   */
  async submitFeedback(
    orderId: string,
    feedbackData: { rating: number; tags?: string[]; tipAmount?: number; comment?: string }
  ): Promise<Order> {
    const order = await db.getOrderById(this.normalizeOrderId(orderId));
    if (!order) throw new OrderNotFoundError(orderId);
    if (order.status !== 'delivered') {
      throw new ValidationError({ status: 'Feedback can only be submitted for delivered orders.' });
    }

    order.delivery.feedback = {
      rating: feedbackData.rating,
      tags: feedbackData.tags || [],
      tipAmount: feedbackData.tipAmount || 0,
      comment: feedbackData.comment || '',
      submittedAt: new Date().toISOString(),
    };

    const saved = await db.saveOrder(order);
    orderEventEmitter.emit(`order_${saved.id}`, saved);
    return saved;
  },

  /**
   * Generates a Return Merchandise Authorization (RMA)
   */
  async requestReturn(orderId: string, returnData: { reason: string; items?: string[] }): Promise<Order> {
    const order = await db.getOrderById(this.normalizeOrderId(orderId));
    if (!order) throw new OrderNotFoundError(orderId);
    if (order.status !== 'delivered') {
      throw new ValidationError({ status: 'Returns can only be requested for delivered orders.' });
    }

    const rma = `RMA-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    order.delivery.returnRequest = {
      rmaNumber: rma,
      status: 'pending_dropoff',
      reason: returnData.reason,
      items: returnData.items || order.items.map((i) => i.name),
      requestedAt: new Date().toISOString(),
    };

    const returnEvent: TimelineEvent = {
      id: `act-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: 'Return Authorized',
      description: `Return Merchandise Authorization (${rma}) generated. Reason: ${returnData.reason}.`,
    };
    order.activityLog.unshift(returnEvent);

    const saved = await db.saveOrder(order);
    orderEventEmitter.emit(`order_${saved.id}`, saved);
    return saved;
  },

  /**
   * Resets demo order to baseline
   */
  async resetOrder(orderId: string): Promise<Order> {
    const restored = await db.resetOrder(this.normalizeOrderId(orderId));
    if (!restored) throw new OrderNotFoundError(orderId);
    orderEventEmitter.emit(`order_${restored.id}`, restored);
    return restored;
  },

  /**
   * Creates a brand new custom order dynamically on the fly
   */
  async createCustomOrder(input: CreateOrderRequest): Promise<Order> {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderId = `ORD-${randomNum}-CST`;
    const nowIso = new Date().toISOString();

    const items = input.items.map((item, idx) => ({
      id: `cst-item-${randomNum}-${idx + 1}-${Date.now()}`,
      name: item.name,
      sku: `CST-SKU-${randomNum}-${idx + 1}`,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.quantity * item.unitPrice,
      imageUrl: item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop&q=80',
      variant: item.variant || 'Standard Edition',
    }));

    const subtotal = items.reduce((sum, it) => sum + it.totalPrice, 0);
    const shipping = subtotal > 100 ? 0 : 9.99;
    const tax = +(subtotal * 0.0825).toFixed(2);
    const total = +(subtotal + shipping + tax).toFixed(2);

    const initialStatus = input.initialStatus || 'pending';

    const order: Order = {
      id: orderId,
      orderNumber: randomNum,
      orderDate: nowIso,
      status: initialStatus,
      customer: {
        name: input.customerName,
        email: input.customerEmail,
        phone: input.customerPhone,
        address: {
          name: input.customerName,
          street: input.street,
          city: input.city,
          state: input.state,
          postalCode: input.postalCode,
          country: input.country || 'United States',
        },
      },
      items,
      pricing: {
        subtotal,
        shipping,
        tax,
        discount: 0,
        total,
        currency: 'USD',
      },
      delivery: {
        carrier: input.carrier || 'Dukanoo Swift Delivery',
        trackingNumber: `DKN-${randomNum}-EXP`,
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        shippingMethod: 'Express Courier Transit',
      },
      payment: {
        method: 'Visa •••• 9911',
        status: 'Paid',
        transactionId: `txn_dyn_${randomNum}`,
      },
      timeline: [
        { stage: 'pending', label: 'Order Placed', description: 'Order created', status: 'completed', timestamp: nowIso },
        { stage: 'confirmed', label: 'Order Confirmed', description: 'Payment verified', status: initialStatus === 'pending' ? 'upcoming' : 'completed', timestamp: initialStatus === 'pending' ? null : nowIso },
        { stage: 'preparing', label: 'Preparing Package', description: 'Queued for packing', status: (initialStatus === 'pending' || initialStatus === 'confirmed') ? 'upcoming' : 'completed', timestamp: null },
        { stage: 'dispatched', label: 'Dispatched & In Transit', description: 'On route with courier', status: initialStatus === 'dispatched' ? 'current' : initialStatus === 'delivered' ? 'completed' : 'upcoming', timestamp: null },
        { stage: 'delivered', label: 'Delivered', description: 'Delivered safely', status: initialStatus === 'delivered' ? 'completed' : 'upcoming', timestamp: null },
      ],
      activityLog: [
        {
          id: `act-init-${Date.now()}`,
          timestamp: nowIso,
          title: 'Custom Demo Order Created',
          description: `Order ${orderId} initialized with ${items.length} custom line items.`,
        },
      ],
    };

    const saved = await db.saveOrder(order);
    return saved;
  },
};
