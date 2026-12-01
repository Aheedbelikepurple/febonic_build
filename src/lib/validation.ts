import { z } from 'zod';

const id = z.string().trim().min(1).max(120);
const optionalId = z.string().trim().max(120).optional();
const isoDate = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD.');

export const auditInputSchema = z.object({
  actor: z.string().trim().max(160).optional(),
  source: z.string().trim().min(1).max(80).default('dashboard'),
  reason: z.string().trim().max(500).optional(),
}).strict();

const orderStatuses = z.enum(['Pending', 'In Production', 'Quality Check', 'Ready for Delivery', 'Shipped', 'Delivered', 'Cancelled']);
const lifecycleStatuses = z.enum(['DRAFT', 'AWAITING_PAYMENT', 'PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_FOR_DELIVERY', 'DISPATCHED', 'DELIVERED', 'CANCELLED']);

export const orderInputSchema = z.object({
  id: optionalId,
  customerId: id,
  customerName: z.string().trim().min(1).max(200),
  customerPhone: z.string().trim().max(50).optional(),
  customerEmail: z.string().trim().email().max(320).or(z.literal('')).optional(),
  customerCity: z.string().trim().max(120).optional(),
  customerAddress: z.string().trim().max(1000).optional(),
  productId: z.string().trim().max(120).optional().default(''),
  productName: z.string().trim().min(1).max(240),
  quantity: z.number().int().positive().max(10000),
  orderDate: isoDate,
  expectedDelivery: isoDate.optional().or(z.literal('')),
  status: orderStatuses,
  urgency: z.enum(['Normal', 'Urgent']),
  trackingNumber: z.string().trim().max(200).optional(),
  internalNotes: z.string().trim().max(5000).optional(),
  totalAmount: z.number().finite().nonnegative(),
  deliveryAddress: z.string().trim().max(1000).optional().default(''),
  lifecycleStatus: lifecycleStatuses.optional(),
  paymentStatus: z.enum(['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED']).optional(),
  paymentMethod: z.enum(['UPI', 'BANK_TRANSFER', 'CARD', 'CASH', 'OTHER']).optional(),
  paymentReference: z.string().trim().max(200).optional(),
  invoiceId: z.string().trim().max(200).optional(),
  invoiceStatus: z.enum(['NOT_CREATED', 'CREATED', 'CANCELLED']).optional(),
}).strict();

export const customerInputSchema = z.object({
  id: optionalId,
  name: z.string().trim().min(1).max(200),
  phone: z.string().trim().max(50),
  email: z.string().trim().email().max(320).or(z.literal('')),
  city: z.string().trim().max(120),
  communicationPref: z.enum(['WhatsApp', 'Email']),
  address: z.string().trim().max(1000).optional(),
  notes: z.string().trim().max(5000).optional(),
  companyName: z.string().trim().max(200).optional(),
  gstin: z.string().trim().max(40).optional(),
  billingAddress: z.string().trim().max(1000).optional(),
  deliveryAddress: z.string().trim().max(1000).optional(),
  customerType: z.enum(['individual', 'corporate']).optional(),
}).strict();

export const productInputSchema = z.object({
  id: optionalId,
  name: z.string().trim().min(1).max(240),
  category: z.string().trim().max(120),
  material: z.string().trim().max(160),
  colour: z.string().trim().max(120),
  price: z.number().finite().nonnegative(),
  customMade: z.boolean(),
  imageUrl: z.string().trim().url().optional().or(z.literal('')),
  description: z.string().trim().max(5000).optional(),
  inStock: z.boolean(),
  dimensions: z.string().trim().max(200).optional(),
}).strict();

export const urgentRequestInputSchema = z.object({
  id: optionalId,
  customerId: id.optional(),
  orderId: id.optional(),
  description: z.string().trim().min(1).max(5000),
  priority: z.enum(['Low', 'Normal', 'High', 'Critical']),
  date: isoDate.optional(),
  status: z.enum(['Pending', 'Approved', 'Rejected', 'Resolved']),
  notes: z.string().trim().max(5000).optional(),
}).strict();

export const communicationInputSchema = z.object({
  id: optionalId,
  customerId: id.optional(),
  orderId: id.optional(),
  channel: z.enum(['WhatsApp', 'Email']),
  messageTemplate: z.string().trim().min(1).max(10000),
  createdDate: z.string().trim().optional(),
  status: z.enum(['Delivered', 'Pending', 'Failed']),
}).strict();

export const mutationBodySchema = z.object({
  entity: z.enum(['orders', 'customers', 'products', 'urgentRequests', 'communications']),
  action: z.enum(['add', 'update']),
  id: id.optional(),
  data: z.record(z.string(), z.unknown()),
  audit: auditInputSchema.optional(),
}).strict().superRefine((value, context) => {
  if (value.action === 'update' && !value.id) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['id'], message: 'An id is required for updates.' });
  }
});

export const statusEmailRequestSchema = z.object({
  orderId: id,
  customerName: z.string().trim().max(200).optional(),
  customerEmail: z.string().trim().email().max(320).optional().or(z.literal('')),
  productName: z.string().trim().max(240).optional(),
  oldStatus: z.string().trim().max(80).optional(),
  newStatus: z.string().trim().min(1).max(80),
}).strict();

const agentActionSchema = z.object({
  name: z.enum(['update_order', 'update_customer', 'update_urgent_request', 'send_customer_email']),
  args: z.record(z.string(), z.unknown()),
}).strict();

export const agentRequestSchema = z.object({
  message: z.string().trim().max(10000).optional(),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(10000),
  }).strict()).max(20).optional(),
  context: z.record(z.string(), z.unknown()).optional(),
  confirmedAction: agentActionSchema.optional(),
  agentRole: z.enum(['owner', 'operations']).optional(),
}).strict().refine((body) => Boolean(body.confirmedAction || body.message), {
  message: 'A message or confirmed action is required.',
});

export const siteAgentRequestSchema = z.object({
  message: z.string().trim().min(1).max(10000),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(10000),
  }).strict()).max(20).optional(),
}).strict();

export type AuditInput = z.infer<typeof auditInputSchema>;
