export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export type TimelineStatus = 'completed' | 'current' | 'upcoming';

export interface TimelineCheckpoint {
  stage: OrderStatus;
  label: string;
  description: string;
  status: TimelineStatus;
  timestamp: string | null;
  estimatedDate?: string | null;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  location?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  imageUrl: string;
  variant?: string;
}

export interface PricingDetails {
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  discountCode?: string;
  total: number;
  currency: string;
}

export interface ShippingAddress {
  name: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  address: ShippingAddress;
}

export interface CourierDriver {
  name: string;
  phone: string;
  photoUrl: string;
  vehicle: string;
  plate: string;
  rating: number;
  stopsAway?: number;
  currentLocationName?: string;
}

export interface ProofOfDelivery {
  deliveredAt: string;
  recipientName: string;
  location: string;
  carrierConfirmationCode: string;
  photoUrl?: string;
  signatureName?: string;
}

export interface DeliveryFeedback {
  rating: number;
  tags: string[];
  tipAmount?: number;
  comment?: string;
  submittedAt: string;
}

export interface ReturnRequest {
  rmaNumber: string;
  status: 'pending_dropoff' | 'received' | 'refunded';
  reason: string;
  items: string[];
  requestedAt: string;
}

export interface DeliveryInfo {
  carrier: string;
  trackingNumber?: string;
  trackingUrl?: string;
  estimatedDelivery: string;
  actualDelivery?: string;
  shippingMethod: string;
  driver?: CourierDriver;
  deliveryInstructions?: string;
  proofOfDelivery?: ProofOfDelivery;
  feedback?: DeliveryFeedback;
  returnRequest?: ReturnRequest;
}

export interface PaymentDetails {
  method: string;
  status: string;
  transactionId: string;
}

export interface Order {
  id: string;
  orderNumber: number;
  orderDate: string;
  status: OrderStatus;
  customer: CustomerDetails;
  items: OrderItem[];
  pricing: PricingDetails;
  delivery: DeliveryInfo;
  timeline: TimelineCheckpoint[];
  activityLog: TimelineEvent[];
  payment: PaymentDetails;
  notes?: string;
}

export interface LookupRequest {
  orderId: string;
  verificationValue: string; // phone, email, or zip
  verificationType?: 'email' | 'phone' | 'postalCode' | 'auto';
}

export interface CreateOrderRequest {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    imageUrl?: string;
    variant?: string;
  }>;
  initialStatus?: OrderStatus;
  carrier?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface DemoOrderSummary {
  orderId: string;
  status: OrderStatus;
  statusLabel: string;
  customerName: string;
  email: string;
  phone: string;
  postalCode: string;
  totalAmount: number;
  itemsCount: number;
  description: string;
}
