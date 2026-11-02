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

export interface DeliveryInfo {
  carrier: string;
  trackingNumber?: string;
  trackingUrl?: string;
  estimatedDelivery: string;
  actualDelivery?: string;
  shippingMethod: string;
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
