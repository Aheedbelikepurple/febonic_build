export type OrderStatus = 'Pending' | 'In Production' | 'Quality Check' | 'Ready for Delivery' | 'Shipped' | 'Delivered' | 'Cancelled';
export type CanonicalOrderStatus = 'DRAFT' | 'AWAITING_PAYMENT' | 'PAYMENT_CONFIRMED' | 'IN_PRODUCTION' | 'READY_FOR_DELIVERY' | 'DISPATCHED' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'UPI' | 'BANK_TRANSFER' | 'CARD' | 'CASH' | 'OTHER';
export type UrgencyLevel = 'Normal' | 'Urgent';
export type RequestPriority = 'Low' | 'Normal' | 'High' | 'Critical';
export type RequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Resolved';
export type CommunicationChannel = 'WhatsApp' | 'Email';
export type CommunicationStatus = 'Delivered' | 'Pending' | 'Failed';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  totalOrders: number;
  latestOrderDate: string;
  communicationPref: CommunicationChannel;
  address?: string;
  notes?: string;
  joinedDate: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  material: string;
  colour: string;
  price: number;
  customMade: boolean;
  imageUrl?: string;
  description?: string;
  inStock: boolean;
  dimensions?: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  quantity: number;
  orderDate: string;
  expectedDelivery: string;
  status: OrderStatus;
  urgency: UrgencyLevel;
  trackingNumber?: string;
  internalNotes?: string;
  totalAmount: number;
  deliveryAddress: string;
  activityLog: ActivityEntry[];
  lifecycleStatus?: CanonicalOrderStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentReference?: string;
  invoiceId?: string;
  invoiceStatus?: 'NOT_CREATED' | 'CREATED' | 'CANCELLED';
  workOrderStatus?: string;
  deliveryStatus?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerCity?: string;
  customerAddress?: string;
}

export interface ActivityEntry {
  timestamp: string;
  action: string;
  user: string;
}

export interface UrgentRequest {
  id: string;
  customerId: string;
  customerName: string;
  orderId: string;
  description: string;
  priority: RequestPriority;
  date: string;
  status: RequestStatus;
  notes?: string;
}

export interface Communication {
  id: string;
  customerId: string;
  customerName: string;
  orderId: string;
  channel: CommunicationChannel;
  messageTemplate: string;
  createdDate: string;
  status: CommunicationStatus;
}
