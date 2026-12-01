'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Plus,
  Edit2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  ShoppingBag,
  MessageCircle,
  X,
  User,
  ArrowRight,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';
import { Customer, CommunicationChannel, OrderStatus } from '@/types';

const statusStyles: Record<OrderStatus, string> = {
  'Pending': 'bg-[#F7F5F0] text-[#6B6256] border-[#E8E5DF]',
  'In Production': 'bg-[#242321] text-white border-[#242321]',
  'Quality Check': 'bg-[#6B6256] text-white border-[#6B6256]',
  'Ready for Delivery': 'bg-[#DED5C8] text-[#242321] border-[#DED5C8]',
  'Shipped': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Delivered': 'bg-emerald-100 text-emerald-900 border-emerald-300',
  'Cancelled': 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function CustomersPage() {
  const { customers, orders, addCustomer, updateCustomer, showToast } = useFebonic();

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [prefFilter, setPrefFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'latestOrderDate' | 'totalOrders' | 'name'>('latestOrderDate');

  // Customer Profile Drawer
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Add / Edit Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formCity, setFormCity] = useState('Dubai');
  const [formAddress, setFormAddress] = useState('');
  const [formPref, setFormPref] = useState<CommunicationChannel>('WhatsApp');
  const [formNotes, setFormNotes] = useState('');

  // Selected Customer Details
  const selectedCustomer = useMemo(() => {
    return customers.find((c) => c.id === selectedCustomerId) || null;
  }, [customers, selectedCustomerId]);

  // Customer Orders
  const customerOrders = useMemo(() => {
    if (!selectedCustomerId) return [];
    return orders.filter((o) => o.customerId === selectedCustomerId);
  }, [orders, selectedCustomerId]);

  // Customer Lifetime Spend
  const lifetimeSpend = useMemo(() => {
    return customerOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  }, [customerOrders]);

  // All Cities
  const cities = useMemo(() => {
    return Array.from(new Set(customers.map((c) => c.city)));
  }, [customers]);

  // Filtered Customers
  const filteredCustomers = useMemo(() => {
    return customers
      .filter((c) => {
        const search = searchTerm.toLowerCase();
        const matchesSearch =
          !search ||
          c.name.toLowerCase().includes(search) ||
          c.email.toLowerCase().includes(search) ||
          c.phone.toLowerCase().includes(search) ||
          c.city.toLowerCase().includes(search);

        const matchesCity = cityFilter === 'All' || c.city === cityFilter;
        const matchesPref = prefFilter === 'All' || c.communicationPref === prefFilter;

        return matchesSearch && matchesCity && matchesPref;
      })
      .sort((a, b) => {
        if (sortBy === 'totalOrders') return b.totalOrders - a.totalOrders;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return new Date(b.latestOrderDate).getTime() - new Date(a.latestOrderDate).getTime();
      });
  }, [customers, searchTerm, cityFilter, prefFilter, sortBy]);

  // Open Edit Modal
  const handleOpenEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormName(customer.name);
    setFormEmail(customer.email);
    setFormPhone(customer.phone);
    setFormCity(customer.city);
    setFormAddress(customer.address || '');
    setFormPref(customer.communicationPref);
    setFormNotes(customer.notes || '');
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormCity('Dubai');
    setFormAddress('');
    setFormPref('WhatsApp');
    setFormNotes('');
    setShowAddModal(true);
  };

  // Submit Add or Edit
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCustomer) {
      updateCustomer(editingCustomer.id, {
        name: formName,
        email: formEmail,
        phone: formPhone,
        city: formCity,
        address: formAddress,
        communicationPref: formPref,
        notes: formNotes,
      });
      setEditingCustomer(null);
    } else {
      const highestCustomerNumber = customers.reduce((max, customer) => {
        const match = customer.id.match(/^CUST(\d+)$/);
        return Math.max(max, match ? Number(match[1]) : 0);
      }, 0);
      const newId = `CUST${String(highestCustomerNumber + 1).padStart(3, '0')}`;
      const today = new Date().toISOString().split('T')[0];
      const newCust: Customer = {
        id: newId,
        name: formName,
        email: formEmail,
        phone: formPhone,
        city: formCity,
        totalOrders: 0,
        latestOrderDate: today,
        communicationPref: formPref,
        address: formAddress,
        notes: formNotes,
        joinedDate: today,
      };
      addCustomer(newCust);
      setShowAddModal(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8E5DF] pb-5">
        <div>
          <span className="text-[11px] font-semibold tracking-widest text-[#A69B8B] uppercase">
            Client Directory
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-[#242321] tracking-tight mt-0.5">
            Private Clients & Patrons
          </h1>
          <p className="text-sm text-[#A69B8B] mt-1">
            Managing {customers.length} bespoke interior design patrons and commercial partners.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors shadow-sm self-start sm:self-auto cursor-pointer"
        >
          <Plus size={15} />
          Add Client
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A69B8B]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by client name, email, phone, city…"
            className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl pl-10 pr-4 py-2 text-xs text-[#242321] placeholder:text-[#A69B8B] outline-none focus:border-[#242321] focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* City Filter */}
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] font-medium outline-none focus:border-[#242321] cursor-pointer"
          >
            <option value="All">All Cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          {/* Channel Preference */}
          <select
            value={prefFilter}
            onChange={(e) => setPrefFilter(e.target.value)}
            className="bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] font-medium outline-none focus:border-[#242321] cursor-pointer"
          >
            <option value="All">All Channels</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Email">Email</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'latestOrderDate' | 'totalOrders' | 'name')}
            className="bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] font-medium outline-none focus:border-[#242321] cursor-pointer"
          >
            <option value="latestOrderDate">Latest Order</option>
            <option value="totalOrders">Total Orders</option>
            <option value="name">Client Name</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#E8E5DF] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8E5DF] text-[#A69B8B] text-[11px] uppercase tracking-wider bg-[#F7F5F0]/70">
                <th className="text-left font-semibold px-5 py-3.5">Client ID</th>
                <th className="text-left font-semibold px-5 py-3.5">Client Name</th>
                <th className="text-left font-semibold px-5 py-3.5">Contact Details</th>
                <th className="text-left font-semibold px-5 py-3.5">Location</th>
                <th className="text-left font-semibold px-5 py-3.5">Total Orders</th>
                <th className="text-left font-semibold px-5 py-3.5">Latest Order</th>
                <th className="text-left font-semibold px-5 py-3.5">Pref</th>
                <th className="text-right font-semibold px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5DF]">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-[#A69B8B] text-xs">
                    No clients found matching the search criteria.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedCustomerId(c.id)}
                    className="hover:bg-[#F7F5F0]/60 transition-colors cursor-pointer group"
                  >
                    <td className="px-5 py-4 font-mono font-bold text-[#A69B8B] text-xs whitespace-nowrap">
                      {c.id}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#242321] text-white text-xs font-semibold flex items-center justify-center">
                          {c.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-semibold text-[#242321] text-sm">{c.name}</p>
                          <p className="text-[11px] text-[#A69B8B]">Joined {c.joinedDate}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#6B6256] whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-[#242321] font-medium">
                        <Phone size={12} className="text-[#A69B8B]" /> {c.phone}
                      </div>
                      <div className="flex items-center gap-1.5 text-[#A69B8B] mt-0.5">
                        <Mail size={12} className="text-[#A69B8B]" /> {c.email}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-[#242321] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F5F0] border border-[#E8E5DF]">
                        <MapPin size={11} className="text-[#A69B8B]" /> {c.city}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs font-bold text-[#242321] whitespace-nowrap">
                      {c.totalOrders} {c.totalOrders === 1 ? 'order' : 'orders'}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#6B6256] whitespace-nowrap">
                      {c.latestOrderDate}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B6256] bg-[#F7F5F0] px-2 py-0.5 rounded-full border border-[#E8E5DF]">
                        {c.communicationPref === 'WhatsApp' ? (
                          <MessageCircle size={11} className="text-emerald-600" />
                        ) : (
                          <Mail size={11} className="text-[#A69B8B]" />
                        )}
                        {c.communicationPref}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="p-1.5 rounded-lg text-[#6B6256] hover:bg-[#DED5C8]/40 hover:text-[#242321] transition-colors"
                        title="Edit Client"
                      >
                        <Edit2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CUSTOMER PROFILE DRAWER */}
      {/* ========================================================================= */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-xs transition-opacity animate-in fade-in">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-[#E8E5DF] animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-6 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#242321] text-white text-base font-bold flex items-center justify-center">
                  {selectedCustomer.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-[#242321]">{selectedCustomer.name}</h2>
                    <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-[#E8E5DF] text-[#A69B8B]">
                      {selectedCustomer.id}
                    </span>
                  </div>
                  <p className="text-xs text-[#A69B8B] mt-0.5">Client since {selectedCustomer.joinedDate}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(selectedCustomer)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#242321] text-white rounded-xl text-xs font-semibold hover:bg-[#3D3A36] cursor-pointer"
                >
                  <Edit2 size={13} /> Edit Profile
                </button>
                <button
                  onClick={() => setSelectedCustomerId(null)}
                  className="p-2 text-[#A69B8B] hover:text-[#242321] rounded-xl hover:bg-white transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-[#242321]">
              {/* Financial & Order Metric Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#F7F5F0]/60 p-3.5 rounded-xl border border-[#E8E5DF] text-center">
                  <span className="text-[10px] font-semibold text-[#A69B8B] uppercase tracking-wider block">
                    Total Orders
                  </span>
                  <span className="text-xl font-bold text-[#242321] mt-1 block">
                    {selectedCustomer.totalOrders}
                  </span>
                </div>
                <div className="bg-[#F7F5F0]/60 p-3.5 rounded-xl border border-[#E8E5DF] text-center">
                  <span className="text-[10px] font-semibold text-[#A69B8B] uppercase tracking-wider block">
                    Lifetime Spend
                  </span>
                  <span className="text-xl font-bold text-[#242321] mt-1 block">
                    ₹{lifetimeSpend.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="bg-[#F7F5F0]/60 p-3.5 rounded-xl border border-[#E8E5DF] text-center">
                  <span className="text-[10px] font-semibold text-[#A69B8B] uppercase tracking-wider block">
                    Preferred
                  </span>
                  <span className="text-sm font-bold text-emerald-700 mt-2 block">
                    {selectedCustomer.communicationPref}
                  </span>
                </div>
              </div>

              {/* Personal & Contact Details */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs space-y-3">
                <h4 className="text-xs font-bold text-[#242321] uppercase tracking-wider">
                  Contact & Residence
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#A69B8B] block">Direct Phone</span>
                    <span className="font-semibold text-[#242321]">{selectedCustomer.phone}</span>
                  </div>
                  <div>
                    <span className="text-[#A69B8B] block">Email Address</span>
                    <span className="font-semibold text-[#242321]">{selectedCustomer.email}</span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-[#E8E5DF]">
                    <span className="text-[#A69B8B] block">Delivery Location</span>
                    <span className="font-medium text-[#242321]">
                      {selectedCustomer.address || 'Address on file with concierge'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Client Notes / Style Persona */}
              {selectedCustomer.notes && (
                <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs">
                  <h4 className="text-xs font-bold text-[#242321] uppercase tracking-wider mb-2">
                    Client Design Notes
                  </h4>
                  <p className="text-xs text-[#6B6256] leading-relaxed bg-[#F7F5F0]/60 p-3 rounded-xl border border-[#E8E5DF]">
                    {selectedCustomer.notes}
                  </p>
                </div>
              )}

              {/* Client Order History */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-[#242321] uppercase tracking-wider">
                    Order History ({customerOrders.length})
                  </h4>
                  <Link
                    href={`/orders?search=${encodeURIComponent(selectedCustomer.name)}`}
                    className="text-xs text-[#242321] hover:underline font-semibold"
                  >
                    View in Orders
                  </Link>
                </div>

                <div className="space-y-2">
                  {customerOrders.length === 0 ? (
                    <p className="text-xs text-[#A69B8B] py-3 text-center">
                      No linked orders recorded for this client.
                    </p>
                  ) : (
                    customerOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3 rounded-xl border border-[#E8E5DF] hover:bg-[#F7F5F0]/60 transition-colors flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-[#242321]">{ord.id}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                statusStyles[ord.status]
                              }`}
                            >
                              {ord.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#6B6256] mt-0.5">{ord.productName}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-[#242321] block">
                            ₹{ord.totalAmount.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-[#A69B8B] block">{ord.orderDate}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD / EDIT CUSTOMER MODAL */}
      {/* ========================================================================= */}
      {(showAddModal || editingCustomer) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#E8E5DF] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
              <div>
                <h3 className="text-lg font-bold text-[#242321]">
                  {editingCustomer ? 'Edit Client Profile' : 'Add New Client'}
                </h3>
                <p className="text-xs text-[#A69B8B] mt-0.5">
                  {editingCustomer ? `Editing ${editingCustomer.name}` : 'Register a new interior design patron'}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingCustomer(null);
                }}
                className="p-1.5 rounded-lg text-[#A69B8B] hover:text-[#242321] hover:bg-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Tariq Al-Hashimi"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+971 50 123 4567"
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="client@example.com"
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    City / Territory *
                  </label>
                  <input
                    type="text"
                    required
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="Dubai, Abu Dhabi, London…"
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Communication Channel
                  </label>
                  <select
                    value={formPref}
                    onChange={(e) => setFormPref(e.target.value as CommunicationChannel)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Delivery Address / Residence
                </label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Villa / Penthouse, District"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Design Preferences & Client Notes
                </label>
                <textarea
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Style preferences (e.g., Japandi, Mid-century), delivery instructions…"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl p-3 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E8E5DF]">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingCustomer(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B6256] hover:bg-[#F7F5F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors"
                >
                  {editingCustomer ? 'Save Changes' : 'Register Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
