import { db } from '../db/index.js';
import { Order, LookupRequest, DemoOrderSummary } from '../types.js';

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

export const orderService = {
  /**
   * Cleans and normalizes phone strings for robust digit matching
   */
  normalizePhone(phone: string): string {
    return phone.replace(/\D/g, '');
  },

  /**
   * Cleans and normalizes email strings
   */
  normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  },

  /**
   * Cleans order IDs (e.g., "ord-7821-del" -> "ORD-7821-DEL")
   */
  normalizeOrderId(orderId: string): string {
    return orderId.trim().toUpperCase();
  },

  /**
   * Verifies if input matches customer email, phone, or postal code
   */
  verifyCustomer(order: Order, verificationValue: string, verificationType?: string): boolean {
    const val = verificationValue.trim();
    if (!val) return false;

    const valLower = val.toLowerCase();
    const valDigits = this.normalizePhone(val);

    const customerEmail = this.normalizeEmail(order.customer.email);
    const customerPhoneDigits = this.normalizePhone(order.customer.phone);
    const customerPostalCode = order.customer.address.postalCode.trim().toLowerCase();

    // Explicit type checks if specified
    if (verificationType === 'email') {
      return valLower === customerEmail;
    }
    if (verificationType === 'phone') {
      return valDigits.length >= 4 && (customerPhoneDigits.endsWith(valDigits) || customerPhoneDigits === valDigits);
    }
    if (verificationType === 'postalCode') {
      return valLower === customerPostalCode;
    }

    // Auto detection
    // 1. Direct Email match
    if (valLower === customerEmail) return true;

    // 2. Phone match (exact digits or last 4 digits)
    if (valDigits.length >= 4 && (customerPhoneDigits === valDigits || customerPhoneDigits.endsWith(valDigits))) {
      return true;
    }

    // 3. Postal code match
    if (valLower === customerPostalCode) return true;

    return false;
  },

  /**
   * Looks up an order by ID and verifies customer credentials
   */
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

  /**
   * Get order directly (for internal or verified requests)
   */
  async getOrder(orderId: string): Promise<Order | null> {
    return db.getOrderById(this.normalizeOrderId(orderId));
  },

  /**
   * Returns list of demo orders with hints for reviewers
   */
  async getDemoOrders(): Promise<DemoOrderSummary[]> {
    return db.getAllDemoSummaries();
  },
};
