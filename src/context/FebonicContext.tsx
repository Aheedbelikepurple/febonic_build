'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { settings as initialSettings } from '@/data/settings';
import {
  Order,
  Customer,
  Product,
  UrgentRequest,
  Communication,
} from '@/types';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface FebonicContextType {
  orders: Order[];
  customers: Customer[];
  products: Product[];
  urgentRequests: UrgentRequest[];
  communications: Communication[];
  settings: typeof initialSettings;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  addOrder: (order: Order) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  updateUrgentRequest: (id: string, updates: Partial<UrgentRequest>) => void;
  addCommunication: (comm: Communication) => void;
  updateCommunication: (id: string, updates: Partial<Communication>) => void;
  updateSettings: (newSettings: Partial<typeof initialSettings>) => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  isLoading: boolean;
  dataError: string | null;
}

type PersistedEntity = 'orders' | 'customers' | 'products' | 'urgentRequests' | 'communications';

const FebonicContext = createContext<FebonicContextType | undefined>(undefined);

export function FebonicProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [urgentRequests, setUrgentRequests] = useState<UrgentRequest[]>([]);
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [settings, setSettings] = useState(initialSettings);
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSupabaseData() {
      try {
        const response = await fetch('/api/supabase-data');
        if (!response.ok) throw new Error('Unable to load Supabase data');
        const data = await response.json();
        if (!active) return;
        setDataError(null);

        setCustomers(data.customers ?? []);
        setProducts(data.products ?? []);
        setOrders(data.orders ?? []);
        setUrgentRequests(data.urgentRequests ?? []);
        setCommunications(data.notifications ?? []);
        setIsLoading(false);
      } catch (error) {
        console.error('Supabase data load failed:', error);
        if (active) {
          setIsLoading(false);
          setDataError(error instanceof Error ? error.message : 'Unable to load workspace data.');
        }
      }
    }

    loadSupabaseData();
    return () => { active = false; };
  }, []);

  const showToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = crypto.randomUUID();
    const newToast: ToastMessage = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const persistMutation = async (
    entity: PersistedEntity,
    action: 'add' | 'update',
    data: object,
    id?: string,
  ): Promise<{ result?: { id?: string; row?: Record<string, unknown> } } | undefined> => {
    try {
      const response = await fetch('/api/supabase-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity, action, id, data }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Unable to save changes to the database.');
      }
      return await response.json() as { result?: { id?: string; row?: Record<string, unknown> } };
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Database Sync Failed',
        message: error instanceof Error ? error.message : 'Your local change was not saved to Supabase.',
      });
      return undefined;
    }
  };

  const updateOrder = (id: string, updates: Partial<Order>) => {
    const existingOrder = orders.find((order) => order.id === id);
    setOrders((prev) => prev.map((ord) => (ord.id === id ? { ...ord, ...updates } : ord)));
    void persistMutation('orders', 'update', updates, id);

    if (existingOrder && updates.status && updates.status !== existingOrder.status) {
      const customer = customers.find((item) => item.id === existingOrder.customerId);
      if (!customer?.email) {
        showToast({
          type: 'warning',
          title: 'Status Saved, Email Skipped',
          message: `${existingOrder.customerName} does not have an email address on file.`,
        });
      } else {
        void fetch('/api/order-status-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: existingOrder.id,
            customerName: existingOrder.customerName,
            customerEmail: customer.email,
            productName: existingOrder.productName,
            oldStatus: existingOrder.status,
            newStatus: updates.status,
          }),
        }).then(async (response) => {
          if (!response.ok) {
            const result = await response.json().catch(() => ({}));
            throw new Error(result.error || 'Unable to send status email.');
          }
          showToast({
            type: 'success',
            title: 'Status Email Sent',
            message: `${existingOrder.customerName} was notified about ${updates.status}.`,
          });
        }).catch((error) => {
          showToast({
            type: 'warning',
            title: 'Status Saved, Email Not Sent',
            message: error instanceof Error ? error.message : 'The customer email could not be sent.',
          });
        });
      }
    }
  };

  const addOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    // update customer totalOrders
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === order.customerId
          ? { ...c, totalOrders: c.totalOrders + 1, latestOrderDate: order.orderDate }
          : c
      )
    );
    void persistMutation('orders', 'add', order).then((result) => {
      const generatedId = result?.result?.id;
      const generatedCustomerId = typeof result?.result?.row?.customer_id === 'string' ? result.result.row.customer_id : undefined;
      if (generatedId || generatedCustomerId) {
        setOrders((current) => current.map((item) => item === order ? { ...item, id: generatedId ?? item.id, customerId: generatedCustomerId ?? item.customerId } : item));
      }
    });
    showToast({
      type: 'success',
      title: 'Order Created',
      message: `Order ${order.id} for ${order.customerName} has been recorded.`,
    });
  };

  const addCustomer = (customer: Customer) => {
    setCustomers((prev) => [customer, ...prev]);
    void persistMutation('customers', 'add', customer).then((result) => {
      const generatedId = result?.result?.id;
      if (generatedId) setCustomers((current) => current.map((item) => item === customer ? { ...item, id: generatedId } : item));
    });
    showToast({
      type: 'success',
      title: 'Customer Added',
      message: `${customer.name} has been added to customer directory.`,
    });
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    void persistMutation('customers', 'update', updates, id);
    showToast({
      type: 'success',
      title: 'Customer Updated',
      message: 'Customer information has been successfully saved.',
    });
  };

  const addProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
    void persistMutation('products', 'add', product).then((result) => {
      const generatedId = result?.result?.id;
      if (generatedId) setProducts((current) => current.map((item) => item === product ? { ...item, id: generatedId } : item));
    });
    showToast({
      type: 'success',
      title: 'Product Added',
      message: `${product.name} is now listed in the catalogue.`,
    });
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    void persistMutation('products', 'update', updates, id);
    showToast({
      type: 'success',
      title: 'Product Updated',
      message: 'Product specifications and pricing updated.',
    });
  };

  const updateUrgentRequest = (id: string, updates: Partial<UrgentRequest>) => {
    setUrgentRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, ...updates } : req))
    );
    void persistMutation('urgentRequests', 'update', updates, id);
    showToast({
      type: 'info',
      title: 'Request Status Changed',
      message: `Urgent Request ${id} is now ${updates.status || 'updated'}.`,
    });
  };

  const addCommunication = (comm: Communication) => {
    setCommunications((prev) => [comm, ...prev]);
    void persistMutation('communications', 'add', comm).then((result) => {
      const generatedId = result?.result?.id;
      if (generatedId) setCommunications((current) => current.map((item) => item === comm ? { ...item, id: generatedId } : item));
    });
    showToast({
      type: 'success',
      title: 'Notification Logged',
      message: `${comm.channel} message simulated for ${comm.customerName}.`,
    });
  };

  const updateCommunication = (id: string, updates: Partial<Communication>) => {
    setCommunications((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    void persistMutation('communications', 'update', updates, id);
  };

  const updateSettings = (newSettings: Partial<typeof initialSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...newSettings,
    }));
    showToast({
      type: 'success',
      title: 'Settings Saved',
      message: 'Configuration and profile preferences updated.',
    });
  };

  return (
    <FebonicContext.Provider
      value={{
        orders,
        customers,
        products,
        urgentRequests,
        communications,
        settings,
        searchQuery,
        setSearchQuery,
        updateOrder,
        addOrder,
        addCustomer,
        updateCustomer,
        addProduct,
        updateProduct,
        updateUrgentRequest,
        addCommunication,
        updateCommunication,
        updateSettings,
        showToast,
        isLoading,
        dataError,
      }}
    >
      {children}

      {/* Elegant Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto bg-white border border-[#E8E5DF] rounded-xl shadow-lg p-4 flex items-start gap-3 transition-all duration-300 animate-in slide-in-from-bottom-2"
          >
            <div className="flex-shrink-0 mt-0.5">
              {t.type === 'success' && <CheckCircle2 size={18} className="text-emerald-700" />}
              {t.type === 'info' && <Info size={18} className="text-[#242321]" />}
              {t.type === 'warning' && <AlertTriangle size={18} className="text-amber-600" />}
              {t.type === 'error' && <XCircle size={18} className="text-red-600" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#242321]">{t.title}</p>
              {t.message && <p className="text-xs text-[#A69B8B] mt-0.5 leading-relaxed">{t.message}</p>}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-[#A69B8B] hover:text-[#242321] p-1 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </FebonicContext.Provider>
  );
}

export function useFebonic() {
  const context = useContext(FebonicContext);
  if (!context) {
    throw new Error('useFebonic must be used within a FebonicProvider');
  }
  return context;
}
