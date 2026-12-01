'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Filter,
  Download,
  Plus,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit3,
  X,
  Clock,
  CheckCircle,
  Truck,
  AlertCircle,
  FileText,
  User,
  Package,
  Calendar,
  Save,
} from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';
import { Customer, Order, OrderStatus, UrgencyLevel, ActivityEntry, CommunicationChannel } from '@/types';

const statusStyles: Record<OrderStatus, string> = {
  'Pending': 'bg-[#F7F5F0] text-[#6B6256] border-[#E8E5DF]',
  'In Production': 'bg-[#242321] text-white border-[#242321]',
  'Quality Check': 'bg-[#6B6256] text-white border-[#6B6256]',
  'Ready for Delivery': 'bg-[#DED5C8] text-[#242321] border-[#DED5C8]',
  'Shipped': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Delivered': 'bg-emerald-100 text-emerald-900 border-emerald-300',
  'Cancelled': 'bg-rose-50 text-rose-700 border-rose-200',
};

const allStatuses: OrderStatus[] = [
  'Pending',
  'In Production',
  'Quality Check',
  'Ready for Delivery',
  'Shipped',
  'Delivered',
  'Cancelled',
];

function OrdersContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialSelected = searchParams.get('selected') || null;

  const { orders, customers, products, updateOrder, addOrder, addCustomer, updateCustomer, showToast } = useFebonic();

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'orderDate' | 'expectedDelivery' | 'totalAmount' | 'customerName'>('orderDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Selected Order Drawer & Edit Mode
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(initialSelected);
  const [isEditing, setIsEditing] = useState(false);

  // Edit Form Fields
  const [editStatus, setEditStatus] = useState<OrderStatus>('In Production');
  const [editDeliveryDate, setEditDeliveryDate] = useState('');
  const [editTrackingNumber, setEditTrackingNumber] = useState('');
  const [editUrgency, setEditUrgency] = useState<UrgencyLevel>('Normal');
  const [editNotes, setEditNotes] = useState('');

  // Add Order Dialog
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCustomerId, setNewCustomerId] = useState('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [newCustomerCity, setNewCustomerCity] = useState('');
  const [newCustomerPref, setNewCustomerPref] = useState<CommunicationChannel>('WhatsApp');
  const [newProductId, setNewProductId] = useState('');
  const [newProductName, setNewProductName] = useState('');
  const [newUnitPrice, setNewUnitPrice] = useState(0);
  const [newQuantity, setNewQuantity] = useState(1);
  const [newDeliveryDate, setNewDeliveryDate] = useState('');
  const [newUrgency, setNewUrgency] = useState<UrgencyLevel>('Normal');
  const [newNotes, setNewNotes] = useState('');
  const [newDeliveryAddress, setNewDeliveryAddress] = useState('');

  // Selected Order Object
  const selectedOrder = useMemo(() => {
    return orders.find((o) => o.id === selectedOrderId) || null;
  }, [orders, selectedOrderId]);

  // Open Drawer and Populate Edit Fields
  const handleSelectOrder = (order: Order, editMode = false) => {
    setSelectedOrderId(order.id);
    setIsEditing(editMode);
    setEditStatus(order.status);
    setEditDeliveryDate(order.expectedDelivery);
    setEditTrackingNumber(order.trackingNumber || '');
    setEditUrgency(order.urgency);
    setEditNotes(order.internalNotes || '');
  };

  // Filter & Sort Logic
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      // Search
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        !search ||
        o.id.toLowerCase().includes(search) ||
        o.customerName.toLowerCase().includes(search) ||
        o.productName.toLowerCase().includes(search);

      // Status
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;

      // Urgency
      const matchesUrgency = urgencyFilter === 'All' || o.urgency === urgencyFilter;

      // Date Range Filter
      let matchesDate = true;
      if (dateFilter !== 'All') {
        const now = new Date();
        const deliveryDate = new Date(o.expectedDelivery);
        const diffDays = Math.ceil((deliveryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (dateFilter === 'next7') matchesDate = diffDays >= 0 && diffDays <= 7;
        else if (dateFilter === 'next30') matchesDate = diffDays >= 0 && diffDays <= 30;
        else if (dateFilter === 'overdue') matchesDate = diffDays < 0 && o.status !== 'Delivered' && o.status !== 'Cancelled';
      }

      return matchesSearch && matchesStatus && matchesUrgency && matchesDate;
    }).sort((a, b) => {
      let comp = 0;
      if (sortBy === 'orderDate') {
        comp = new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime();
      } else if (sortBy === 'expectedDelivery') {
        comp = new Date(a.expectedDelivery).getTime() - new Date(b.expectedDelivery).getTime();
      } else if (sortBy === 'totalAmount') {
        comp = a.totalAmount - b.totalAmount;
      } else if (sortBy === 'customerName') {
        comp = a.customerName.localeCompare(b.customerName);
      }
      return sortOrder === 'asc' ? comp : -comp;
    });
  }, [orders, searchTerm, statusFilter, urgencyFilter, dateFilter, sortBy, sortOrder]);

  // Paginated Slices
  const totalPages = Math.ceil(filteredOrders.length / pageSize) || 1;
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, currentPage]);

  // Save Order Edits
  const handleSaveOrderEdits = () => {
    if (!selectedOrder) return;

    const changes: string[] = [];
    if (selectedOrder.status !== editStatus) changes.push(`Status changed from ${selectedOrder.status} to ${editStatus}`);
    if (selectedOrder.expectedDelivery !== editDeliveryDate) changes.push(`Delivery updated to ${editDeliveryDate}`);
    if (selectedOrder.urgency !== editUrgency) changes.push(`Urgency set to ${editUrgency}`);
    if (selectedOrder.trackingNumber !== editTrackingNumber) changes.push(`Tracking set to ${editTrackingNumber || 'None'}`);

    const newActivity: ActivityEntry[] = [...(selectedOrder.activityLog || [])];
    if (changes.length > 0) {
      newActivity.unshift({
        timestamp: new Date().toISOString(),
        action: changes.join('; '),
        user: 'febnoic_owner (Admin)',
      });
    }

    updateOrder(selectedOrder.id, {
      status: editStatus,
      expectedDelivery: editDeliveryDate,
      trackingNumber: editTrackingNumber || undefined,
      urgency: editUrgency,
      internalNotes: editNotes,
      activityLog: newActivity,
    });

    setIsEditing(false);
    showToast({
      type: 'success',
      title: 'Order Updated',
      message: `Order ${selectedOrder.id} has been modified successfully.`,
    });
  };

  const handleQuickStatusChange = (order: Order, status: OrderStatus) => {
    if (order.status === status) return;

    updateOrder(order.id, {
      status,
      activityLog: [
        {
          timestamp: new Date().toISOString(),
          action: `Status changed from ${order.status} to ${status}`,
          user: 'febnoic_owner (Admin)',
        },
        ...(order.activityLog || []),
      ],
    });
    showToast({
      type: 'success',
      title: 'Order Status Updated',
      message: `${order.id} is now ${status}.`,
    });
  };

  // Create New Order
  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === newCustomerId || c.name === newCustomerName);
    const prod = products.find((p) => p.id === newProductId || p.name === newProductName);
    const customerName = newCustomerName.trim() || cust?.name || 'Unnamed Client';
    const productName = newProductName.trim() || prod?.name || 'Custom Furniture Piece';
    const quantity = Number(newQuantity) || 1;
    const unitPrice = Number(newUnitPrice) || prod?.price || 0;

    const today = new Date().toISOString().split('T')[0];
    const customerId = cust?.id || 'CUSTOMER-NEW';
    if (cust) {
      updateCustomer(customerId, {
        name: customerName,
        phone: newCustomerPhone,
        email: newCustomerEmail,
        city: newCustomerCity,
        communicationPref: newCustomerPref,
        address: newDeliveryAddress,
      });
    }

    const orderObj: Order = {
      id: '',
      customerId,
      customerName,
      productId: prod?.id || 'PRODUCT-NEW',
      productName,
      quantity,
      orderDate: today,
      expectedDelivery: newDeliveryDate || '2026-12-15',
      status: 'Pending',
      urgency: newUrgency,
      internalNotes: newNotes,
      totalAmount: unitPrice * quantity,
      deliveryAddress: newDeliveryAddress || cust?.address || 'Dubai Design District, UAE',
      customerPhone: newCustomerPhone,
      customerEmail: newCustomerEmail,
      customerCity: newCustomerCity,
      customerAddress: newDeliveryAddress,
      activityLog: [
        {
          timestamp: new Date().toISOString(),
          action: 'Order created via Febonic Admin',
          user: 'febnoic_owner',
        },
      ],
    };

    addOrder(orderObj);
    setShowAddModal(false);
    // Reset form
    setNewCustomerId('');
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewCustomerEmail('');
    setNewCustomerCity('');
    setNewCustomerPref('WhatsApp');
    setNewProductId('');
    setNewProductName('');
    setNewUnitPrice(0);
    setNewQuantity(1);
    setNewDeliveryDate('');
    setNewUrgency('Normal');
    setNewNotes('');
    setNewDeliveryAddress('');
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Order ID,Customer,Product,Quantity,Order Date,Expected Delivery,Status,Urgency,Amount (INR),Address'];
    const rows = filteredOrders.map((o) =>
      [
        o.id,
        `"${o.customerName}"`,
        `"${o.productName}"`,
        o.quantity,
        o.orderDate,
        o.expectedDelivery,
        o.status,
        o.urgency,
        o.totalAmount,
        `"${o.deliveryAddress.replace(/"/g, '""')}"`,
      ].join(',')
    );

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Febonic_Orders_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast({
      type: 'info',
      title: 'CSV Exported',
      message: `${filteredOrders.length} orders downloaded successfully.`,
    });
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8E5DF] pb-5">
        <div>
          <span className="text-[11px] font-semibold tracking-widest text-[#A69B8B] uppercase">
            Management Atelier
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-[#242321] tracking-tight mt-0.5">
            Client Orders
          </h1>
          <p className="text-sm text-[#A69B8B] mt-1">
            Tracking {orders.length} bespoke commissions, fabrications and white-glove dispatches.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E8E5DF] text-xs font-semibold text-[#242321] hover:bg-[#F7F5F0] transition-colors shadow-sm cursor-pointer"
          >
            <Download size={15} className="text-[#A69B8B]" />
            Export CSV
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors shadow-sm cursor-pointer"
          >
            <Plus size={15} />
            Add Order
          </button>
        </div>
      </div>

      {/* Control Bar: Search & Filters */}
      <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A69B8B]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search order ID, client name, product…"
            className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl pl-10 pr-4 py-2 text-xs text-[#242321] placeholder:text-[#A69B8B] outline-none focus:border-[#242321] focus:bg-white transition-all"
          />
        </div>

        {/* Filter: Status */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] font-medium outline-none focus:border-[#242321] cursor-pointer"
          >
            <option value="All">All Statuses ({orders.length})</option>
            {allStatuses.map((st) => (
              <option key={st} value={st}>
                {st} ({orders.filter((o) => o.status === st).length})
              </option>
            ))}
          </select>

          {/* Filter: Urgency */}
          <select
            value={urgencyFilter}
            onChange={(e) => {
              setUrgencyFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] font-medium outline-none focus:border-[#242321] cursor-pointer"
          >
            <option value="All">All Priority</option>
            <option value="Normal">Normal</option>
            <option value="Urgent">Urgent Only</option>
          </select>

          {/* Filter: Delivery Schedule */}
          <select
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] font-medium outline-none focus:border-[#242321] cursor-pointer"
          >
            <option value="All">All Dates</option>
            <option value="next7">Next 7 Days</option>
            <option value="next30">Next 30 Days</option>
            <option value="overdue">Overdue / Action Needed</option>
          </select>

          {/* Sort Menu */}
          <div className="flex items-center border border-[#E8E5DF] rounded-xl overflow-hidden bg-[#F7F5F0]/60">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'orderDate' | 'expectedDelivery' | 'totalAmount' | 'customerName')}
              className="bg-transparent px-3 py-2 text-xs text-[#242321] font-medium outline-none cursor-pointer"
            >
              <option value="orderDate">Date Ordered</option>
              <option value="expectedDelivery">Expected Delivery</option>
              <option value="totalAmount">Total Amount</option>
              <option value="customerName">Client Name</option>
            </select>
            <button
              onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
              className="px-2 py-2 hover:bg-[#E8E5DF] text-[#242321] transition-colors"
              title="Toggle sort direction"
            >
              <ArrowUpDown size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#E8E5DF] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8E5DF] text-[#A69B8B] text-[11px] uppercase tracking-wider bg-[#F7F5F0]/70">
                <th className="text-left font-semibold px-5 py-3.5">Order ID</th>
                <th className="text-left font-semibold px-5 py-3.5">Client</th>
                <th className="text-left font-semibold px-5 py-3.5">Product & Qty</th>
                <th className="text-left font-semibold px-5 py-3.5">Total Amount</th>
                <th className="text-left font-semibold px-5 py-3.5">Order Date</th>
                <th className="text-left font-semibold px-5 py-3.5">Expected Delivery</th>
                <th className="text-left font-semibold px-5 py-3.5">Status</th>
                <th className="text-left font-semibold px-5 py-3.5">Urgency</th>
                <th className="text-right font-semibold px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5DF]">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-[#A69B8B] text-xs">
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => handleSelectOrder(o, false)}
                    className="hover:bg-[#F7F5F0]/60 transition-colors cursor-pointer group"
                  >
                    <td className="px-5 py-4 font-bold text-[#242321] whitespace-nowrap">
                      {o.id}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#242321] whitespace-nowrap">
                      {o.customerName}
                    </td>
                    <td className="px-5 py-4 text-[#6B6256]">
                      <div className="font-medium text-[#242321]">{o.productName}</div>
                      <div className="text-[11px] text-[#A69B8B]">Qty: {o.quantity}</div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#242321] whitespace-nowrap">
                      ₹{o.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-4 text-[#6B6256] text-xs whitespace-nowrap">
                      {new Date(o.orderDate).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-4 text-[#242321] text-xs font-medium whitespace-nowrap">
                      {new Date(o.expectedDelivery).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <select
                        aria-label={`Change status for ${o.id}`}
                        value={o.status}
                        onChange={(e) => handleQuickStatusChange(o, e.target.value as OrderStatus)}
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          statusStyles[o.status] || 'bg-gray-100 text-gray-800'
                        } cursor-pointer outline-none focus:ring-2 focus:ring-[#A69B8B]/50`}
                      >
                        {allStatuses.map((status) => (
                          <option key={status} value={status} className="bg-white text-[#242321]">
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {o.urgency === 'Urgent' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                          Urgent
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#A69B8B] font-medium">Normal</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleSelectOrder(o, false)}
                          className="p-1.5 rounded-lg text-[#6B6256] hover:bg-[#DED5C8]/40 hover:text-[#242321] transition-colors"
                          title="View Order Details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => handleSelectOrder(o, true)}
                          className="p-1.5 rounded-lg text-[#6B6256] hover:bg-[#DED5C8]/40 hover:text-[#242321] transition-colors"
                          title="Edit Order"
                        >
                          <Edit3 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="px-6 py-4 border-t border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/40">
          <span className="text-xs text-[#A69B8B]">
            Showing <strong className="text-[#242321]">{filteredOrders.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</strong> to{' '}
            <strong className="text-[#242321]">{Math.min(currentPage * pageSize, filteredOrders.length)}</strong> of{' '}
            <strong className="text-[#242321]">{filteredOrders.length}</strong> orders
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-[#E8E5DF] bg-white text-[#242321] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F7F5F0]"
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentPage(idx + 1)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors ${
                  currentPage === idx + 1
                    ? 'bg-[#242321] text-white'
                    : 'bg-white border border-[#E8E5DF] text-[#6B6256] hover:bg-[#F7F5F0]'
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-[#E8E5DF] bg-white text-[#242321] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F7F5F0]"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ORDER DETAILS & EDIT SIDE DRAWER */}
      {/* ========================================================================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-xs transition-opacity animate-in fade-in">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-[#E8E5DF] animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-6 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#A69B8B] tracking-wider uppercase">
                    Order Details
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                      statusStyles[selectedOrder.status]
                    }`}
                  >
                    {selectedOrder.status}
                  </span>
                  {selectedOrder.urgency === 'Urgent' && (
                    <span className="text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full">
                      URGENT
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-[#242321] mt-1">{selectedOrder.id}</h2>
              </div>

              <div className="flex items-center gap-2">
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#242321] text-white rounded-xl text-xs font-semibold hover:bg-[#3D3A36] cursor-pointer"
                  >
                    <Edit3 size={13} /> Edit Order
                  </button>
                ) : (
                  <button
                    onClick={handleSaveOrderEdits}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 text-white rounded-xl text-xs font-semibold hover:bg-emerald-900 cursor-pointer shadow-sm"
                  >
                    <Save size={13} /> Save Changes
                  </button>
                )}
                <button
                  onClick={() => setSelectedOrderId(null)}
                  className="p-2 text-[#A69B8B] hover:text-[#242321] rounded-xl hover:bg-white transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-[#242321]">
              {/* EDIT FORM MODE */}
              {isEditing ? (
                <div className="space-y-4 bg-[#F7F5F0]/70 p-5 rounded-2xl border border-[#E8E5DF]">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8E5DF]">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#242321]">
                      Edit Order Status & Delivery
                    </span>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="text-xs text-[#A69B8B] hover:underline"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Status Dropdown */}
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1.5">
                      Production Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                      className="w-full bg-white border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-semibold text-[#242321] outline-none focus:border-[#242321]"
                    >
                      {allStatuses.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Urgency */}
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1.5">
                      Urgency Level
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEditUrgency('Normal')}
                        className={`py-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                          editUrgency === 'Normal'
                            ? 'bg-[#242321] text-white border-[#242321]'
                            : 'bg-white border-[#E8E5DF] text-[#6B6256]'
                        }`}
                      >
                        Normal
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditUrgency('Urgent')}
                        className={`py-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                          editUrgency === 'Urgent'
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-white border-[#E8E5DF] text-[#6B6256]'
                        }`}
                      >
                        Urgent
                      </button>
                    </div>
                  </div>

                  {/* Expected Delivery Date */}
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1.5">
                      Expected Delivery Date
                    </label>
                    <input
                      type="date"
                      value={editDeliveryDate}
                      onChange={(e) => setEditDeliveryDate(e.target.value)}
                      className="w-full bg-white border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>

                  {/* Tracking Number */}
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1.5">
                      Tracking / Dispatch Ref
                    </label>
                    <input
                      type="text"
                      value={editTrackingNumber}
                      onChange={(e) => setEditTrackingNumber(e.target.value)}
                      placeholder="e.g. FEB-DXB-9871"
                      className="w-full bg-white border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>

                  {/* Internal Notes */}
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1.5">
                      Internal Notes
                    </label>
                    <textarea
                      rows={3}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Special assembly instructions, bespoke finish specifications…"
                      className="w-full bg-white border border-[#E8E5DF] rounded-xl p-3 text-xs text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={handleSaveOrderEdits}
                      className="w-full py-2.5 bg-[#242321] text-white rounded-xl text-xs font-semibold hover:bg-[#3D3A36] transition-colors"
                    >
                      Update & Log Activity
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Order Overview Summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F7F5F0]/60 p-4 rounded-xl border border-[#E8E5DF]">
                  <span className="text-[11px] text-[#A69B8B] block font-medium">Order Value</span>
                  <span className="text-lg font-bold text-[#242321] mt-0.5 block">
                    ₹{selectedOrder.totalAmount.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-[#6B6256]">Paid in Full</span>
                </div>
                <div className="bg-[#F7F5F0]/60 p-4 rounded-xl border border-[#E8E5DF]">
                  <span className="text-[11px] text-[#A69B8B] block font-medium">Expected Delivery</span>
                  <span className="text-lg font-bold text-[#242321] mt-0.5 block">
                    {new Date(selectedOrder.expectedDelivery).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                  <span className="text-[11px] text-[#6B6256]">White-glove Service</span>
                </div>
              </div>

              {/* Client Information */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#242321] uppercase tracking-wider">
                  <User size={14} className="text-[#A69B8B]" />
                  Client Details
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[#A69B8B] block">Client Name</span>
                    <span className="font-semibold text-[#242321]">{selectedOrder.customerName}</span>
                  </div>
                  <div>
                    <span className="text-[#A69B8B] block">Client ID</span>
                    <span className="font-mono text-[#6B6256]">{selectedOrder.customerId}</span>
                  </div>
                  <div className="col-span-2 mt-1">
                    <span className="text-[#A69B8B] block">Delivery Address</span>
                    <span className="font-medium text-[#242321]">{selectedOrder.deliveryAddress}</span>
                  </div>
                </div>
              </div>

              {/* Product Information */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#242321] uppercase tracking-wider">
                  <Package size={14} className="text-[#A69B8B]" />
                  Item Specifications
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#242321] text-sm">{selectedOrder.productName}</p>
                    <p className="text-[#A69B8B] text-[11px] mt-0.5">Product ID: {selectedOrder.productId}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-[#242321] block">Qty: {selectedOrder.quantity}</span>
                    <span className="text-xs text-[#6B6256]">
                      ₹{(selectedOrder.totalAmount / selectedOrder.quantity).toLocaleString('en-IN')} / unit
                    </span>
                  </div>
                </div>
              </div>

              {/* Logistics & Tracking */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#242321] uppercase tracking-wider">
                  <Truck size={14} className="text-[#A69B8B]" />
                  Logistics & Tracking
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-[#A69B8B]">Tracking Reference</span>
                  <span className="font-mono font-bold text-[#242321]">
                    {selectedOrder.trackingNumber || 'Unassigned / Local Atelier Transit'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs py-1 border-t border-[#E8E5DF]">
                  <span className="text-[#A69B8B]">Ordered On</span>
                  <span className="text-[#242321] font-medium">{selectedOrder.orderDate}</span>
                </div>
              </div>

              {/* Internal Notes */}
              {selectedOrder.internalNotes && (
                <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#242321] uppercase tracking-wider mb-2">
                    <FileText size={14} className="text-[#A69B8B]" />
                    Atelier Notes
                  </div>
                  <p className="text-xs text-[#6B6256] leading-relaxed bg-[#F7F5F0]/60 p-3 rounded-xl border border-[#E8E5DF]">
                    {selectedOrder.internalNotes}
                  </p>
                </div>
              )}

              {/* Order Activity Timeline */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-[#242321] uppercase tracking-wider mb-3">
                  <Clock size={14} className="text-[#A69B8B]" />
                  Audit & Production History
                </div>
                <div className="relative pl-5 space-y-3">
                  <div className="absolute left-2 top-1 bottom-1 w-0.5 bg-[#E8E5DF]" />
                  {(selectedOrder.activityLog || []).map((entry, idx) => (
                    <div key={idx} className="relative text-xs">
                      <div className="absolute -left-5 mt-1 w-2.5 h-2.5 rounded-full bg-[#242321] border-2 border-white" />
                      <p className="font-semibold text-[#242321]">{entry.action}</p>
                      <div className="flex items-center justify-between text-[10px] text-[#A69B8B] mt-0.5">
                        <span>by {entry.user}</span>
                        <span>{new Date(entry.timestamp).toLocaleString('en-GB')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD ORDER MODAL */}
      {/* ========================================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#E8E5DF] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
              <div>
                <h3 className="text-lg font-bold text-[#242321]">Create New Order</h3>
                <p className="text-xs text-[#A69B8B] mt-0.5">Record a bespoke furniture commission</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-[#A69B8B] hover:text-[#242321] hover:bg-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="p-6 space-y-4">
              {/* Customer */}
              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Client name *
                </label>
                <input
                  type="text"
                  required
                  list="order-customers"
                  value={newCustomerName}
                  onChange={(e) => {
                    const value = e.target.value;
                    setNewCustomerName(value);
                    const selectedCust = customers.find((c) => c.name === value);
                    setNewCustomerId(selectedCust?.id || '');
                    if (selectedCust) {
                      setNewCustomerPhone(selectedCust.phone);
                      setNewCustomerEmail(selectedCust.email);
                      setNewCustomerCity(selectedCust.city);
                      setNewCustomerPref(selectedCust.communicationPref);
                      setNewDeliveryAddress(selectedCust.address || '');
                    }
                  }}
                  placeholder="Type a client name or choose a saved client"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-medium text-[#242321] outline-none focus:border-[#242321]"
                />
                <datalist id="order-customers">
                  {customers.map((c) => (
                    <option key={c.id} value={c.name}>{c.city}</option>
                  ))}
                </datalist>
              </div>

              {/* Customer database fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">Phone</label>
                  <input
                    type="tel"
                    value={newCustomerPhone}
                    onChange={(e) => setNewCustomerPhone(e.target.value)}
                    placeholder="+971 50 000 0000"
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">Email</label>
                  <input
                    type="email"
                    value={newCustomerEmail}
                    onChange={(e) => setNewCustomerEmail(e.target.value)}
                    placeholder="client@example.com"
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">City</label>
                  <input
                    type="text"
                    value={newCustomerCity}
                    onChange={(e) => setNewCustomerCity(e.target.value)}
                    placeholder="Dubai"
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">WhatsApp consent</label>
                  <select
                    value={newCustomerPref}
                    onChange={(e) => setNewCustomerPref(e.target.value as CommunicationChannel)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  >
                    <option value="WhatsApp">Opted in</option>
                    <option value="Email">Email only</option>
                  </select>
                </div>
              </div>

              {/* Product and pricing */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Furniture piece *
                  </label>
                  <input
                    type="text"
                    required
                    list="order-products"
                    value={newProductName}
                    onChange={(e) => {
                      const value = e.target.value;
                      const selectedProduct = products.find((p) => p.name === value);
                      setNewProductName(value);
                      setNewProductId(selectedProduct?.id || '');
                      if (selectedProduct) setNewUnitPrice(selectedProduct.price);
                    }}
                    placeholder="Type a product or custom piece"
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-medium text-[#242321] outline-none focus:border-[#242321]"
                  />
                  <datalist id="order-products">
                    {products.map((p) => (
                      <option key={p.id} value={p.name}>₹{p.price.toLocaleString('en-IN')}</option>
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Unit price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newUnitPrice || ''}
                    onChange={(e) => setNewUnitPrice(Number(e.target.value))}
                    placeholder="0"
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-medium text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(parseInt(e.target.value) || 1)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-medium text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
              </div>

              {/* Dates & Urgency */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Target Delivery *
                  </label>
                  <input
                    type="date"
                    required
                    value={newDeliveryDate}
                    onChange={(e) => setNewDeliveryDate(e.target.value)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Urgency
                  </label>
                  <select
                    value={newUrgency}
                    onChange={(e) => setNewUrgency(e.target.value as UrgencyLevel)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Urgent">Urgent Priority</option>
                  </select>
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Delivery Address
                </label>
                <input
                  type="text"
                  value={newDeliveryAddress}
                  onChange={(e) => setNewDeliveryAddress(e.target.value)}
                  placeholder="Villa / Penthouse address, City"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Atelier Notes
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Special finishes, dimensions or client instructions…"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl p-3 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E8E5DF]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B6256] hover:bg-[#F7F5F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors"
                >
                  Create Order
                </button>
              </div>
    </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-[#A69B8B] text-xs">Loading orders atelier…</div>}>
      <OrdersContent />
    </Suspense>
  );
}
