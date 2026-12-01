'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  CheckCheck,
  X,
  FileText,
  User,
  ShoppingBag,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';
import { UrgentRequest, RequestPriority, RequestStatus } from '@/types';

const priorityBadges: Record<RequestPriority, { bg: string; text: string; border: string }> = {
  Critical: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
  High: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  Normal: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200' },
  Low: { bg: 'bg-[#F7F5F0]', text: 'text-[#6B6256]', border: 'border-[#E8E5DF]' },
};

const statusBadges: Record<RequestStatus, { bg: string; text: string; border: string }> = {
  Pending: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  Approved: { bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-200' },
  Rejected: { bg: 'bg-rose-50', text: 'text-rose-800', border: 'border-rose-200' },
  Resolved: { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' },
};

export default function UrgentRequestsPage() {
  const { urgentRequests, orders, customers, updateUrgentRequest, showToast } = useFebonic();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');

  // Selected Request Modal / Drawer
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');

  // Selected Request
  const selectedRequest = useMemo(() => {
    return urgentRequests.find((r) => r.id === selectedRequestId) || null;
  }, [urgentRequests, selectedRequestId]);

  // Associated Order & Customer
  const associatedOrder = useMemo(() => {
    if (!selectedRequest) return null;
    return orders.find((o) => o.id === selectedRequest.orderId) || null;
  }, [orders, selectedRequest]);

  const associatedCustomer = useMemo(() => {
    if (!selectedRequest) return null;
    return customers.find((c) => c.id === selectedRequest.customerId) || null;
  }, [customers, selectedRequest]);

  // Metrics
  const totalCount = urgentRequests.length;
  const pendingCount = urgentRequests.filter((r) => r.status === 'Pending').length;
  const criticalCount = urgentRequests.filter((r) => r.priority === 'Critical').length;
  const resolvedCount = urgentRequests.filter((r) => r.status === 'Resolved').length;

  // Filtered List
  const filteredRequests = useMemo(() => {
    return urgentRequests.filter((r) => {
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        !search ||
        r.id.toLowerCase().includes(search) ||
        r.customerName.toLowerCase().includes(search) ||
        r.orderId.toLowerCase().includes(search) ||
        r.description.toLowerCase().includes(search);

      const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || r.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [urgentRequests, searchTerm, statusFilter, priorityFilter]);

  // Handle Status Update
  const handleUpdateStatus = (newStatus: RequestStatus) => {
    if (!selectedRequest) return;
    updateUrgentRequest(selectedRequest.id, {
      status: newStatus,
      notes: resolutionNotes ? resolutionNotes : selectedRequest.notes,
    });
  };

  const handleOpenDetail = (req: UrgentRequest) => {
    setSelectedRequestId(req.id);
    setResolutionNotes(req.notes || '');
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8E5DF] pb-5">
        <div>
          <span className="text-[11px] font-semibold tracking-widest text-[#A69B8B] uppercase">
            Priority Concierge
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-[#242321] tracking-tight mt-0.5">
            Urgent Client Requests
          </h1>
          <p className="text-sm text-[#A69B8B] mt-1">
            Escalated delivery timelines, bespoke design modifications & immediate client queries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
            {pendingCount} Pending Resolution
          </span>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-[#E8E5DF] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#A69B8B] uppercase tracking-wider block">
              Total Logged
            </span>
            <span className="text-2xl font-bold text-[#242321] mt-1 block">{totalCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F7F5F0] border border-[#E8E5DF] flex items-center justify-center text-[#242321]">
            <FileText size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#E8E5DF] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider block">
              Pending Actions
            </span>
            <span className="text-2xl font-bold text-[#242321] mt-1 block">{pendingCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
            <Clock size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#E8E5DF] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-rose-700 uppercase tracking-wider block">
              Critical Priority
            </span>
            <span className="text-2xl font-bold text-[#242321] mt-1 block">{criticalCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
            <AlertTriangle size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#E8E5DF] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider block">
              Resolved
            </span>
            <span className="text-2xl font-bold text-[#242321] mt-1 block">{resolvedCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
            <CheckCheck size={18} />
          </div>
        </div>
      </div>

      {/* Control Bar: Search and Filters */}
      <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A69B8B]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search request ID, client, order ref, keywords…"
            className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl pl-10 pr-4 py-2 text-xs text-[#242321] placeholder:text-[#A69B8B] outline-none focus:border-[#242321] focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] font-medium outline-none focus:border-[#242321] cursor-pointer"
          >
            <option value="All">All Statuses ({totalCount})</option>
            <option value="Pending">Pending ({pendingCount})</option>
            <option value="Approved">Approved</option>
            <option value="Resolved">Resolved ({resolvedCount})</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] font-medium outline-none focus:border-[#242321] cursor-pointer"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Normal">Normal</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#E8E5DF] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8E5DF] text-[#A69B8B] text-[11px] uppercase tracking-wider bg-[#F7F5F0]/70">
                <th className="text-left font-semibold px-5 py-3.5">Request ID</th>
                <th className="text-left font-semibold px-5 py-3.5">Client & Order</th>
                <th className="text-left font-semibold px-5 py-3.5">Escalation Summary</th>
                <th className="text-left font-semibold px-5 py-3.5">Priority</th>
                <th className="text-left font-semibold px-5 py-3.5">Logged Date</th>
                <th className="text-left font-semibold px-5 py-3.5">Status</th>
                <th className="text-right font-semibold px-5 py-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5DF]">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-[#A69B8B] text-xs">
                    No urgent requests found matching the current filters.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => {
                  const pBadge = priorityBadges[req.priority];
                  const sBadge = statusBadges[req.status];
                  return (
                    <tr
                      key={req.id}
                      onClick={() => handleOpenDetail(req)}
                      className="hover:bg-[#F7F5F0]/60 transition-colors cursor-pointer group"
                    >
                      <td className="px-5 py-4 font-mono font-bold text-xs text-[#242321] whitespace-nowrap">
                        {req.id}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="font-semibold text-sm text-[#242321]">{req.customerName}</div>
                        <div className="text-[11px] text-[#A69B8B] font-mono mt-0.5">
                          Order #{req.orderId}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#6B6256] max-w-md">
                        <p className="line-clamp-2 leading-relaxed">{req.description}</p>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${pBadge.bg} ${pBadge.text} ${pBadge.border}`}
                        >
                          {req.priority}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#A69B8B] whitespace-nowrap">
                        {req.date}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${sBadge.bg} ${sBadge.text} ${sBadge.border}`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleOpenDetail(req)}
                          className="px-3 py-1.5 rounded-xl border border-[#E8E5DF] bg-white text-xs font-semibold text-[#242321] hover:bg-[#242321] hover:text-white transition-colors"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* REQUEST DETAIL & STATUS CHANGING MODAL / DRAWER */}
      {/* ========================================================================= */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-xs transition-opacity animate-in fade-in">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-[#E8E5DF] animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-6 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#A69B8B] tracking-wider uppercase">
                    Urgent Request
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      priorityBadges[selectedRequest.priority].bg
                    } ${priorityBadges[selectedRequest.priority].text} ${
                      priorityBadges[selectedRequest.priority].border
                    }`}
                  >
                    {selectedRequest.priority} Priority
                  </span>
                </div>
                <h2 className="text-xl font-bold text-[#242321] mt-1">{selectedRequest.id}</h2>
              </div>
              <button
                onClick={() => setSelectedRequestId(null)}
                className="p-2 text-[#A69B8B] hover:text-[#242321] rounded-xl hover:bg-white transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-[#242321]">
              {/* Status Action Switcher */}
              <div className="bg-[#F7F5F0]/70 p-4 rounded-2xl border border-[#E8E5DF] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#242321] uppercase tracking-wider">
                    Current Resolution Status
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                      statusBadges[selectedRequest.status].bg
                    } ${statusBadges[selectedRequest.status].text} ${
                      statusBadges[selectedRequest.status].border
                    }`}
                  >
                    {selectedRequest.status}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 pt-1">
                  {(['Pending', 'Approved', 'Resolved', 'Rejected'] as RequestStatus[]).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleUpdateStatus(st)}
                      className={`py-2 text-xs font-semibold rounded-xl border transition-all text-center cursor-pointer ${
                        selectedRequest.status === st
                          ? 'bg-[#242321] text-white border-[#242321] shadow-xs'
                          : 'bg-white text-[#6B6256] border-[#E8E5DF] hover:bg-[#F7F5F0]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description Card */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs space-y-2">
                <span className="text-xs font-bold text-[#242321] uppercase tracking-wider block">
                  Client Query & Context
                </span>
                <p className="text-xs text-[#242321] leading-relaxed bg-[#F7F5F0]/50 p-3.5 rounded-xl border border-[#E8E5DF]">
                  {selectedRequest.description}
                </p>
                <span className="text-[11px] text-[#A69B8B] block mt-1">Logged on {selectedRequest.date}</span>
              </div>

              {/* Linked Order & Customer Context */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs">
                  <span className="text-[10px] font-semibold text-[#A69B8B] uppercase tracking-wider block">
                    Client Details
                  </span>
                  <p className="font-bold text-sm text-[#242321] mt-1">{selectedRequest.customerName}</p>
                  <p className="text-xs text-[#A69B8B] font-mono mt-0.5">{selectedRequest.customerId}</p>
                  {associatedCustomer && (
                    <p className="text-xs text-[#6B6256] mt-2">
                      Prefers {associatedCustomer.communicationPref} ({associatedCustomer.phone})
                    </p>
                  )}
                </div>

                <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-[#A69B8B] uppercase tracking-wider block">
                      Order Reference
                    </span>
                    <Link
                      href={`/orders?selected=${selectedRequest.orderId}`}
                      className="text-xs text-[#242321] hover:underline font-semibold"
                    >
                      Open
                    </Link>
                  </div>
                  <p className="font-bold text-sm text-[#242321] mt-1">#{selectedRequest.orderId}</p>
                  {associatedOrder && (
                    <>
                      <p className="text-xs text-[#6B6256] mt-0.5">{associatedOrder.productName}</p>
                      <span className="text-[10px] text-[#A69B8B] block mt-2">
                        Delivery: {associatedOrder.expectedDelivery}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Resolution Notes Textarea */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs space-y-2">
                <span className="text-xs font-bold text-[#242321] uppercase tracking-wider block">
                  Resolution Notes & Atelier Response
                </span>
                <textarea
                  rows={3}
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Record call summary with client, factory expedited schedule, or delivery dispatch agreement…"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl p-3 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
                <button
                  onClick={() => {
                    updateUrgentRequest(selectedRequest.id, { notes: resolutionNotes });
                  }}
                  className="px-4 py-2 bg-[#242321] text-white rounded-xl text-xs font-semibold hover:bg-[#3D3A36] transition-colors cursor-pointer"
                >
                  Save Internal Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
