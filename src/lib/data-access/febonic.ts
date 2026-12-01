import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  Communication,
  Customer,
  Order,
  Product,
  UrgentRequest,
  CanonicalOrderStatus,
  OrderStatus,
} from '@/types';
import {
  AuditInput,
  communicationInputSchema,
  customerInputSchema,
  orderInputSchema,
  productInputSchema,
  urgentRequestInputSchema,
} from '@/lib/validation';

type DbRow = Record<string, unknown>;
type Entity = 'orders' | 'customers' | 'products' | 'urgentRequests' | 'communications';
type MutationAction = 'add' | 'update';
type EntitySchema = typeof orderInputSchema | typeof customerInputSchema | typeof productInputSchema | typeof urgentRequestInputSchema | typeof communicationInputSchema;

export type WorkspaceQuery = {
  page?: number;
  pageSize?: number;
  search?: string;
};

export type WorkspacePayload = {
  customers: Customer[];
  products: Product[];
  orders: Order[];
  urgentRequests: UrgentRequest[];
  notifications: Communication[];
  events: DbRow[];
  pagination: Record<string, { page: number; pageSize: number; total: number; totalPages: number }>;
};

const entityConfig: Record<Entity, { table: string; id: string; schema: EntitySchema }> = {
  orders: { table: 'orders', id: 'order_id', schema: orderInputSchema },
  customers: { table: 'customers', id: 'customer_id', schema: customerInputSchema },
  products: { table: 'products', id: 'product_id', schema: productInputSchema },
  urgentRequests: { table: 'urgent_requests', id: 'id', schema: urgentRequestInputSchema },
  communications: { table: 'notification_jobs', id: 'id', schema: communicationInputSchema },
};

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('Supabase server configuration is missing.');
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

function text(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function number(value: unknown, fallback = 0) {
  return typeof value === 'number' ? value : Number(value ?? fallback);
}

function titleCase(value: string) {
  return value.toLowerCase().replace(/^./, (character) => character.toUpperCase());
}

function canonicalToLegacy(status: string): OrderStatus {
  const mapping: Record<string, OrderStatus> = {
    DRAFT: 'Pending',
    AWAITING_PAYMENT: 'Pending',
    PAYMENT_CONFIRMED: 'Pending',
    IN_PRODUCTION: 'In Production',
    READY_FOR_DELIVERY: 'Ready for Delivery',
    DISPATCHED: 'Shipped',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
  };
  return mapping[status] ?? 'Pending';
}

export function legacyToCanonical(status: OrderStatus): CanonicalOrderStatus {
  const mapping: Record<OrderStatus, CanonicalOrderStatus> = {
    Pending: 'AWAITING_PAYMENT',
    'In Production': 'IN_PRODUCTION',
    'Quality Check': 'IN_PRODUCTION',
    'Ready for Delivery': 'READY_FOR_DELIVERY',
    Shipped: 'DISPATCHED',
    Delivered: 'DELIVERED',
    Cancelled: 'CANCELLED',
  };
  return mapping[status];
}

function customerFromRow(row: DbRow, orderRows: DbRow[]): Customer {
  const id = text(row.customer_id);
  const customerOrders = orderRows.filter((order) => text(order.customer_id) === id);
  const latest = customerOrders
    .map((order) => text(order.order_date))
    .sort((a, b) => b.localeCompare(a))[0] ?? text(row.created_at).slice(0, 10);
  return {
    id,
    name: text(row.customer_name, 'Unnamed customer'),
    phone: text(row.phone),
    email: text(row.email),
    city: text(row.city),
    totalOrders: customerOrders.length,
    latestOrderDate: latest,
    communicationPref: row.whatsapp_consent ? 'WhatsApp' : 'Email',
    address: text(row.delivery_address ?? row.address),
    notes: text(row.notes),
    joinedDate: text(row.created_at).slice(0, 10),
  };
}

function productFromRow(row: DbRow): Product {
  return {
    id: text(row.product_id),
    name: text(row.product_name, 'Unnamed product'),
    category: text(row.category),
    material: text(row.material),
    colour: text(row.colour),
    price: number(row.base_price),
    customMade: Boolean(row.custom_made),
    imageUrl: text(row.image_url) || undefined,
    description: text(row.description) || undefined,
    inStock: true,
    dimensions: text(row.dimensions) || undefined,
  };
}

function orderFromRow(row: DbRow, customers: Map<string, DbRow>, products: Map<string, DbRow>, events: DbRow[], workOrders: DbRow[], deliveries: DbRow[]): Order {
  const customer = customers.get(text(row.customer_id));
  const product = products.get(text(row.product_id));
  const canonical = text(row.lifecycle_status) as CanonicalOrderStatus;
  return {
    id: text(row.order_id),
    customerId: text(row.customer_id),
    customerName: text(customer?.customer_name, 'Unknown customer'),
    productId: text(row.product_id),
    productName: text(row.product_name, text(product?.product_name, 'Custom furniture')),
    quantity: number(row.quantity, 1),
    orderDate: text(row.order_date, text(row.created_at).slice(0, 10)),
    expectedDelivery: text(row.expected_delivery_date, text(row.expected_delivery)),
    status: text(row.order_status) as OrderStatus || canonicalToLegacy(canonical),
    urgency: row.is_urgent ? 'Urgent' : 'Normal',
    trackingNumber: text(row.tracking_number) || undefined,
    internalNotes: text(row.notes) || undefined,
    totalAmount: number(row.total_amount, number(product?.base_price) * number(row.quantity, 1)),
    deliveryAddress: text(row.delivery_address ?? customer?.delivery_address ?? customer?.address),
    lifecycleStatus: canonical || legacyToCanonical(text(row.order_status) as OrderStatus),
    paymentStatus: text(row.payment_status) as Order['paymentStatus'],
    paymentMethod: text(row.payment_method) as Order['paymentMethod'],
    paymentReference: text(row.payment_reference) || undefined,
    invoiceId: text(row.invoice_id) || undefined,
    invoiceStatus: text(row.invoice_status) as Order['invoiceStatus'],
    workOrderStatus: text(workOrders.find((work) => text(work.order_id) === text(row.order_id))?.status) || undefined,
    deliveryStatus: text(deliveries.find((delivery) => text(delivery.order_id) === text(row.order_id))?.status) || undefined,
    activityLog: events.filter((event) => text(event.order_id) === text(row.order_id)).map((event) => ({
      timestamp: text(event.created_at),
      action: text(event.event_type),
      user: text(event.changed_by, text(event.source, 'System')),
    })),
  };
}

function urgentRequestFromRow(row: DbRow, customers: Map<string, DbRow>): UrgentRequest {
  const customer = customers.get(text(row.customer_id));
  return {
    id: text(row.id),
    customerId: text(row.customer_id),
    customerName: text(customer?.customer_name, 'Unknown customer'),
    orderId: text(row.order_id),
    description: text(row.request_text),
    priority: titleCase(text(row.priority, 'normal')) as UrgentRequest['priority'],
    date: text(row.created_at).slice(0, 10),
    status: titleCase(text(row.status, 'pending')) as UrgentRequest['status'],
    notes: text(row.notes) || undefined,
  };
}

function communicationFromRow(row: DbRow, customers: Map<string, DbRow>): Communication {
  const customer = customers.get(text(row.customer_id));
  return {
    id: text(row.id),
    customerId: text(row.customer_id),
    customerName: text(customer?.customer_name, 'Unknown customer'),
    orderId: text(row.order_id),
    channel: text(row.channel).toLowerCase() === 'whatsapp' ? 'WhatsApp' : 'Email',
    messageTemplate: text((row.payload as DbRow | null)?.message, text(row.template_key)),
    createdDate: text(row.created_at),
    status: titleCase(text(row.status, 'pending')) as Communication['status'],
  };
}

function safeSearch(value: string) {
  return value.replace(/[%(),]/g, ' ').trim();
}

function compact(row: DbRow) {
  return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== undefined));
}

async function pagedQuery(client: SupabaseClient, table: string, page: number, pageSize: number, search: string, columns: string) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let query = client.from(table).select(columns, { count: 'exact' }).range(from, to);
  const term = safeSearch(search);
  if (term) {
    const field = table === 'customers' ? 'customer_name' : table === 'orders' ? 'order_id' : table === 'products' ? 'product_name' : table === 'urgent_requests' ? 'request_text' : 'template_key';
    query = query.ilike(field, `%${term}%`);
  }
  const result = await query;
  if (result.error) throw result.error;
  return { rows: (result.data ?? []) as unknown as DbRow[], total: result.count ?? 0 };
}

export async function listWorkspace(input: WorkspaceQuery = {}): Promise<WorkspacePayload> {
  const page = Math.max(1, Math.floor(input.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(input.pageSize ?? 100)));
  const search = input.search ?? '';
  const client = getSupabase();
  const [customers, products, orders, urgentRequests, notifications, events, workOrders, deliveries] = await Promise.all([
    pagedQuery(client, 'customers', page, pageSize, search, '*'),
    pagedQuery(client, 'products', page, pageSize, search, '*'),
    pagedQuery(client, 'orders', page, pageSize, search, '*'),
    pagedQuery(client, 'urgent_requests', page, pageSize, search, '*'),
    pagedQuery(client, 'notification_jobs', page, pageSize, search, '*'),
    client.from('order_events').select('*').order('created_at', { ascending: false }).limit(500),
    client.from('work_orders').select('*').limit(500),
    client.from('deliveries').select('*').limit(500),
  ]);
  const failed = [events, workOrders, deliveries].find((result) => result.error);
  if (failed?.error) throw failed.error;
  const customerMap = new Map(customers.rows.map((row) => [text(row.customer_id), row]));
  const productMap = new Map(products.rows.map((row) => [text(row.product_id), row]));
  const pagination = (total: number) => ({ page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
  return {
    customers: customers.rows.map((row) => customerFromRow(row, orders.rows)),
    products: products.rows.map(productFromRow),
    orders: orders.rows.map((row) => orderFromRow(row, customerMap, productMap, (events.data ?? []) as DbRow[], (workOrders.data ?? []) as DbRow[], (deliveries.data ?? []) as DbRow[])),
    urgentRequests: urgentRequests.rows.map((row) => urgentRequestFromRow(row, customerMap)),
    notifications: notifications.rows.map((row) => communicationFromRow(row, customerMap)),
    events: (events.data ?? []) as DbRow[],
    pagination: {
      customers: pagination(customers.total),
      products: pagination(products.total),
      orders: pagination(orders.total),
      urgentRequests: pagination(urgentRequests.total),
      communications: pagination(notifications.total),
    },
  };
}

function toDatabaseRow(entity: Entity, data: DbRow): DbRow {
  if (entity === 'orders') {
    const lifecycleStatus = text(data.lifecycleStatus) || legacyToCanonical(data.status as OrderStatus);
    return compact({
      customer_id: data.customerId,
      product_id: data.productId === undefined ? undefined : text(data.productId) || null,
      product_name: data.productName,
      quantity: data.quantity,
      order_date: data.orderDate,
      expected_delivery: data.expectedDelivery === undefined ? undefined : data.expectedDelivery || null,
      expected_delivery_date: data.expectedDelivery === undefined ? undefined : data.expectedDelivery || null,
      order_status: data.status,
      lifecycle_status: lifecycleStatus,
      is_urgent: data.urgency === undefined ? undefined : data.urgency === 'Urgent',
      tracking_number: data.trackingNumber === undefined ? undefined : data.trackingNumber || null,
      notes: data.internalNotes === undefined ? undefined : data.internalNotes || null,
      total_amount: data.totalAmount,
      payment_status: data.paymentStatus,
      payment_method: data.paymentMethod === undefined ? undefined : data.paymentMethod || null,
      payment_reference: data.paymentReference === undefined ? undefined : data.paymentReference || null,
      invoice_id: data.invoiceId === undefined ? undefined : data.invoiceId || null,
      invoice_status: data.invoiceStatus,
    });
  }
  if (entity === 'customers') {
    return compact({
      customer_name: data.name,
      phone: data.phone,
      email: data.email === undefined ? undefined : data.email || null,
      city: data.city,
      address: data.address === undefined ? undefined : data.address || null,
      delivery_address: data.deliveryAddress === undefined && data.address === undefined ? undefined : data.deliveryAddress || data.address || null,
      billing_address: data.billingAddress === undefined ? undefined : data.billingAddress || null,
      company_name: data.companyName === undefined ? undefined : data.companyName || null,
      gstin: data.gstin === undefined ? undefined : data.gstin || null,
      customer_type: data.customerType,
      whatsapp_consent: data.communicationPref === undefined ? undefined : data.communicationPref === 'WhatsApp',
    });
  }
  if (entity === 'products') {
    return compact({
      product_name: data.name,
      category: data.category,
      material: data.material,
      colour: data.colour,
      base_price: data.price,
      custom_made: data.customMade,
      image_url: data.imageUrl === undefined ? undefined : data.imageUrl || null,
      description: data.description === undefined ? undefined : data.description || null,
      dimensions: data.dimensions === undefined ? undefined : data.dimensions || null,
    });
  }
  if (entity === 'urgentRequests') {
    return compact({
      customer_id: data.customerId === undefined ? undefined : data.customerId || null,
      order_id: data.orderId === undefined ? undefined : data.orderId || null,
      request_text: data.description,
      priority: data.priority === undefined ? undefined : String(data.priority).toLowerCase(),
      status: data.status === undefined ? undefined : String(data.status).toLowerCase(),
      notes: data.notes === undefined ? undefined : data.notes || null,
    });
  }
  return compact({
    customer_id: data.customerId === undefined ? undefined : data.customerId || null,
    order_id: data.orderId === undefined ? undefined : data.orderId || null,
    channel: data.channel === undefined ? undefined : String(data.channel).toLowerCase(),
    payload: data.messageTemplate === undefined ? undefined : { message: data.messageTemplate },
    template_key: data.messageTemplate,
    status: data.status === undefined ? undefined : String(data.status).toLowerCase(),
  });
}

function schemaFor(entity: Entity, action: MutationAction) {
  const schema = entityConfig[entity].schema;
  return action === 'update' ? schema.partial() : schema;
}

export async function mutateEntity(entity: Entity, action: MutationAction, input: DbRow, id: string | undefined, audit: AuditInput = { source: 'dashboard' }) {
  const parsed = schemaFor(entity, action).safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((issue) => `${issue.path.join('.') || 'data'}: ${issue.message}`).join('; '));
  }
  if (action === 'update' && !id) throw new Error('An id is required for updates.');
  const client = getSupabase();
  const config = entityConfig[entity];
  let resolvedInput = parsed.data as DbRow;

  if (action === 'add' && entity === 'orders') {
    const customerId = text(resolvedInput.customerId);
    if (customerId.startsWith('CUSTOMER-')) {
      const email = text(resolvedInput.customerEmail);
      let customerResult = email
        ? await client.from('customers').select('*').eq('email', email).maybeSingle()
        : await client.from('customers').select('*').eq('customer_name', resolvedInput.customerName).maybeSingle();
      if (customerResult.error) throw customerResult.error;
      if (!customerResult.data) {
        customerResult = await client.from('customers').insert({
          customer_name: resolvedInput.customerName,
          phone: text(resolvedInput.customerPhone) || null,
          email: email || null,
          city: text(resolvedInput.customerCity) || null,
          address: text(resolvedInput.customerAddress) || null,
          delivery_address: text(resolvedInput.customerAddress) || null,
        }).select('*').single();
      }
      if (customerResult.error) throw customerResult.error;
      resolvedInput = { ...resolvedInput, customerId: text((customerResult.data as DbRow).customer_id) };
    }
    const productId = text(resolvedInput.productId);
    if (productId.startsWith('PRODUCT-')) {
      const product = await client.from('products').insert({
        product_name: resolvedInput.productName,
        category: 'Custom',
        base_price: Number(resolvedInput.totalAmount) / Math.max(1, Number(resolvedInput.quantity)),
        custom_made: true,
      }).select('*').single();
      if (product.error) throw product.error;
      resolvedInput = { ...resolvedInput, productId: text((product.data as DbRow).product_id) };
    }
  }

  const row = toDatabaseRow(entity, resolvedInput);
  let result;
  if (action === 'add') {
    result = await client.from(config.table).insert(row).select('*').single();
  } else {
    result = await client.from(config.table).update(row).eq(config.id, id).select('*').single();
  }
  if (result.error) throw result.error;
  const created = result.data as DbRow;
  const recordId = text(created[config.id], id);
  const oldStatus = action === 'update' ? text(input.status ?? input.lifecycleStatus) || null : null;
  const newStatus = text(input.status ?? input.lifecycleStatus) || null;
  const auditResult = await client.from('audit_log').insert({
    entity_type: entity,
    entity_id: recordId,
    action: action === 'add' ? 'created' : 'updated',
    actor: audit.actor ?? 'dashboard_user',
    source: audit.source ?? 'dashboard',
    reason: audit.reason ?? `${action === 'add' ? 'Created' : 'Updated'} ${entity}`,
    old_status: oldStatus,
    new_status: newStatus,
    metadata: { fields: Object.keys(input) },
  });
  if (auditResult.error) throw auditResult.error;
  return { id: recordId, row: created };
}

export async function answerSiteAgentQuestion(message: string) {
  const client = getSupabase();
  const normalized = message.toLowerCase();
  const productTerms = normalized
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((term) => term.length > 2 && !['what', 'which', 'tell', 'about', 'show', 'find', 'looking', 'for', 'the', 'and', 'with'].includes(term))
    .slice(0, 4);
  const searchTerm = productTerms.join(' ');

  if (/(track|order|delivery|dispatch|where is)/.test(normalized)) {
    return {
      answer: 'I can help with an order after the order number and customer contact details are verified. I will not show order details from an unverified request.',
      sources: ['Order verification policy'],
      mode: 'database-connected',
    };
  }

  let query = client.from('products').select('product_id, product_name, category, material, colour, base_price, custom_made').limit(6);
  if (searchTerm) query = query.or(`product_name.ilike.%${safeSearch(searchTerm)}%,category.ilike.%${safeSearch(searchTerm)}%,material.ilike.%${safeSearch(searchTerm)}%`);
  const { data, error } = await query;
  if (error) throw error;
  const products = (data ?? []) as DbRow[];

  if (!products.length) {
    return {
      answer: 'I could not find a matching product in the connected Febonic catalogue. I can capture this as an enquiry for the team, but no enquiry will be created from this preview.',
      sources: ['Supabase products catalogue'],
      mode: 'database-connected',
    };
  }

  const lines = products.map((product) => {
    const details = [text(product.category), text(product.material), text(product.colour)].filter(Boolean).join(' · ');
    const price = product.base_price === null || product.base_price === undefined ? '' : ` · ₹${number(product.base_price).toLocaleString('en-IN')}`;
    return `- ${text(product.product_name)}${details ? ` (${details})` : ''}${price}`;
  });
  return {
    answer: `Here are the closest matches from the connected Febonic catalogue:\n\n${lines.join('\n')}\n\nWould you like to ask about one of these pieces or speak with the Febonic team?`,
    sources: ['Supabase products catalogue'],
    mode: 'database-connected',
  };
}
