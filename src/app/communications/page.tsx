'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  Mail,
  Send,
  CheckCheck,
  AlertCircle,
  Clock,
  Search,
  RefreshCw,
  Eye,
  Info,
  X,
  Phone,
} from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';
import { Communication, CommunicationChannel, CommunicationStatus } from '@/types';

const statusStyles: Record<CommunicationStatus, { bg: string; text: string; border: string }> = {
  Delivered: { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' },
  Pending: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  Failed: { bg: 'bg-rose-50', text: 'text-rose-800', border: 'border-rose-200' },
};

export default function CommunicationsPage() {
  const { communications, orders, customers, addCommunication, updateCommunication, showToast } = useFebonic();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'All' | 'WhatsApp' | 'Email' | 'Pending' | 'Delivered' | 'Failed'>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected Message Preview
  const [previewMessage, setPreviewMessage] = useState<Communication | null>(null);

  // Simulate New Message Modal
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [simCustomerId, setSimCustomerId] = useState('');
  const [simOrderId, setSimOrderId] = useState('');
  const [simChannel, setSimChannel] = useState<CommunicationChannel>('WhatsApp');
  const [simTemplate, setSimTemplate] = useState('');

  // Pre-canned Templates
  const templateOptions = [
    'Your [Product] is now in production at our atelier. Expected delivery: [Date].',
    'Your order #[Order] has passed final quality inspection and is ready for dispatch.',
    'White-glove delivery team has scheduled transport for your order #[Order] on [Date].',
    'Thank you for selecting Febonic. Your bespoke commission #[Order] has been officially recorded.',
  ];

  // Metrics
  const totalCount = communications.length;
  const deliveredCount = communications.filter((c) => c.status === 'Delivered').length;
  const pendingCount = communications.filter((c) => c.status === 'Pending').length;
  const failedCount = communications.filter((c) => c.status === 'Failed').length;
  const whatsappCount = communications.filter((c) => c.channel === 'WhatsApp').length;
  const emailCount = communications.filter((c) => c.channel === 'Email').length;

  const successRate = totalCount > 0 ? Math.round((deliveredCount / totalCount) * 100) : 100;

  // Filtered List
  const filteredCommunications = useMemo(() => {
    return communications.filter((c) => {
      // Tab filtering
      let matchesTab = true;
      if (activeTab === 'WhatsApp') matchesTab = c.channel === 'WhatsApp';
      else if (activeTab === 'Email') matchesTab = c.channel === 'Email';
      else if (activeTab === 'Pending') matchesTab = c.status === 'Pending';
      else if (activeTab === 'Delivered') matchesTab = c.status === 'Delivered';
      else if (activeTab === 'Failed') matchesTab = c.status === 'Failed';

      // Search filtering
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        !search ||
        c.customerName.toLowerCase().includes(search) ||
        c.orderId.toLowerCase().includes(search) ||
        c.messageTemplate.toLowerCase().includes(search) ||
        c.id.toLowerCase().includes(search);

      return matchesTab && matchesSearch;
    });
  }, [communications, activeTab, searchTerm]);

  // Resend / Retry Message
  const handleResend = (comm: Communication) => {
    updateCommunication(comm.id, { status: 'Delivered' });
    showToast({
      type: 'success',
      title: 'Message Re-dispatched',
      message: `Simulated retry for ${comm.customerName} marked as Delivered.`,
    });
  };

  // Submit Simulation
  const handleSimulateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === simCustomerId) || customers[0];
    const ord = orders.find((o) => o.id === simOrderId) || orders[0];

    const today = new Date().toISOString().split('T')[0];
    let text = simTemplate;
    if (ord) {
      text = text
        .replace(/\[Product\]/g, ord.productName)
        .replace(/\[Order\]/g, ord.id)
        .replace(/\[Date\]/g, ord.expectedDelivery);
    }

    const newComm: Communication = {
      id: '',
      customerId: cust.id,
      customerName: cust.name,
      orderId: ord ? ord.id : 'ORD-001',
      channel: simChannel,
      messageTemplate: text || 'Your Febonic commission update.',
      createdDate: today,
      status: 'Delivered',
    };

    addCommunication(newComm);
    setShowSimulateModal(false);
    setSimCustomerId('');
    setSimOrderId('');
    setSimTemplate('');
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-12">
      {/* Simulation Banner Notice */}
      <div className="bg-[#DED5C8]/30 border border-[#DED5C8] rounded-2xl p-4 flex items-start gap-3 text-xs text-[#242321]">
        <Info size={16} className="text-[#6B6256] mt-0.5 shrink-0" />
        <div className="flex-1">
          <p className="font-semibold text-[#242321]">Simulated Notification Monitor</p>
          <p className="text-[#6B6256] mt-0.5 leading-relaxed">
            All records displayed below simulate the transactional WhatsApp Business & email notifications
            dispatched to Febonic clients during production milestones and dispatch events.
          </p>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8E5DF] pb-5">
        <div>
          <span className="text-[11px] font-semibold tracking-widest text-[#A69B8B] uppercase">
            Client Communications
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-[#242321] tracking-tight mt-0.5">
            Automated Dispatches
          </h1>
          <p className="text-sm text-[#A69B8B] mt-1">
            Monitoring delivery receipts, WhatsApp templates and transactional concierge emails.
          </p>
        </div>

        <button
          onClick={() => setShowSimulateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors shadow-sm self-start sm:self-auto cursor-pointer"
        >
          <Send size={14} />
          Simulate Notification
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-[#E8E5DF] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#A69B8B] uppercase tracking-wider block">
              Delivery Success
            </span>
            <span className="text-2xl font-bold text-emerald-800 mt-1 block">{successRate}%</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800">
            <CheckCheck size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#E8E5DF] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#6B6256] uppercase tracking-wider block">
              WhatsApp Sent
            </span>
            <span className="text-2xl font-bold text-[#242321] mt-1 block">{whatsappCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F7F5F0] border border-[#E8E5DF] flex items-center justify-center text-emerald-700">
            <MessageSquare size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#E8E5DF] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#6B6256] uppercase tracking-wider block">
              Concierge Emails
            </span>
            <span className="text-2xl font-bold text-[#242321] mt-1 block">{emailCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F7F5F0] border border-[#E8E5DF] flex items-center justify-center text-[#242321]">
            <Mail size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#E8E5DF] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-rose-700 uppercase tracking-wider block">
              Failed / Retried
            </span>
            <span className="text-2xl font-bold text-[#242321] mt-1 block">{failedCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
            <AlertCircle size={18} />
          </div>
        </div>
      </div>

      {/* Tabs and Search */}
      <div className="space-y-3">
        <div className="bg-white border border-[#E8E5DF] rounded-2xl p-3 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(['All', 'WhatsApp', 'Email', 'Pending', 'Delivered', 'Failed'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === tab
                    ? 'bg-[#242321] text-white shadow-xs'
                    : 'text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69B8B]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search client, message, order…"
              className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#242321] placeholder:text-[#A69B8B] outline-none focus:border-[#242321] focus:bg-white transition-all"
            />
          </div>
        </div>
      </div>

      {/* Communications Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#E8E5DF] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8E5DF] text-[#A69B8B] text-[11px] uppercase tracking-wider bg-[#F7F5F0]/70">
                <th className="text-left font-semibold px-5 py-3.5">Channel</th>
                <th className="text-left font-semibold px-5 py-3.5">Client</th>
                <th className="text-left font-semibold px-5 py-3.5">Order</th>
                <th className="text-left font-semibold px-5 py-3.5">Dispatched Message Preview</th>
                <th className="text-left font-semibold px-5 py-3.5">Sent Date</th>
                <th className="text-left font-semibold px-5 py-3.5">Delivery Status</th>
                <th className="text-right font-semibold px-5 py-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5DF]">
              {filteredCommunications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-[#A69B8B] text-xs">
                    No communication dispatches found in this tab.
                  </td>
                </tr>
              ) : (
                filteredCommunications.map((comm) => {
                  const s = statusStyles[comm.status];
                  return (
                    <tr
                      key={comm.id}
                      onClick={() => setPreviewMessage(comm)}
                      className="hover:bg-[#F7F5F0]/60 transition-colors cursor-pointer group"
                    >
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F7F5F0] border border-[#E8E5DF] text-[#242321]">
                          {comm.channel === 'WhatsApp' ? (
                            <MessageSquare size={13} className="text-emerald-700" />
                          ) : (
                            <Mail size={13} className="text-[#6B6256]" />
                          )}
                          {comm.channel}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap font-semibold text-sm text-[#242321]">
                        {comm.customerName}
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-[#6B6256] whitespace-nowrap">
                        #{comm.orderId}
                      </td>
                      <td className="px-5 py-4 text-xs text-[#6B6256] max-w-sm">
                        <p className="line-clamp-1">{comm.messageTemplate}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#A69B8B] whitespace-nowrap">
                        {comm.createdDate}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${s.bg} ${s.text} ${s.border}`}
                        >
                          {comm.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setPreviewMessage(comm)}
                            className="p-1.5 rounded-lg text-[#6B6256] hover:bg-[#DED5C8]/40 hover:text-[#242321] transition-colors"
                            title="Inspect Message"
                          >
                            <Eye size={14} />
                          </button>
                          {comm.status === 'Failed' && (
                            <button
                              onClick={() => handleResend(comm)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#242321] text-white text-[11px] font-semibold rounded-lg hover:bg-[#3D3A36]"
                              title="Resend notification"
                            >
                              <RefreshCw size={11} /> Retry
                            </button>
                          )}
                        </div>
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
      {/* MESSAGE PREVIEW MODAL */}
      {/* ========================================================================= */}
      {previewMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#E8E5DF] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-5 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#A69B8B]">
                  {previewMessage.channel} Dispatch
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    statusStyles[previewMessage.status].bg
                  } ${statusStyles[previewMessage.status].text} ${
                    statusStyles[previewMessage.status].border
                  }`}
                >
                  {previewMessage.status}
                </span>
              </div>
              <button
                onClick={() => setPreviewMessage(null)}
                className="p-1.5 rounded-lg text-[#A69B8B] hover:text-[#242321] hover:bg-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between text-xs pb-3 border-b border-[#E8E5DF]">
                <div>
                  <span className="text-[#A69B8B] block">Recipient</span>
                  <span className="font-bold text-[#242321]">{previewMessage.customerName}</span>
                </div>
                <div className="text-right">
                  <span className="text-[#A69B8B] block">Order Ref</span>
                  <span className="font-mono font-bold text-[#242321]">#{previewMessage.orderId}</span>
                </div>
              </div>

              {/* Message Simulation Device Screen */}
              <div className="bg-[#F7F5F0] p-4 rounded-2xl border border-[#E8E5DF] text-xs">
                <div className="text-[10px] font-bold tracking-wider text-[#A69B8B] uppercase mb-2">
                  {previewMessage.channel === 'WhatsApp' ? 'WhatsApp Business Message' : 'Transactional Email Body'}
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-[#E8E5DF] shadow-xs text-[#242321] leading-relaxed">
                  {previewMessage.messageTemplate}
                </div>
                <div className="text-[10px] text-[#A69B8B] text-right mt-2">
                  Dispatched: {previewMessage.createdDate} • ID: {previewMessage.id}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end">
                <button
                  onClick={() => setPreviewMessage(null)}
                  className="px-4 py-2 bg-[#242321] text-white text-xs font-semibold rounded-xl hover:bg-[#3D3A36]"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SIMULATE NOTIFICATION MODAL */}
      {/* ========================================================================= */}
      {showSimulateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#E8E5DF] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
              <div>
                <h3 className="text-lg font-bold text-[#242321]">Simulate Client Notification</h3>
                <p className="text-xs text-[#A69B8B] mt-0.5">Send a test WhatsApp or Email notification</p>
              </div>
              <button
                onClick={() => setShowSimulateModal(false)}
                className="p-1.5 rounded-lg text-[#A69B8B] hover:text-[#242321] hover:bg-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSimulateSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Target Client *
                </label>
                <select
                  required
                  value={simCustomerId}
                  onChange={(e) => {
                    setSimCustomerId(e.target.value);
                    const matchingOrder = orders.find((o) => o.customerId === e.target.value);
                    if (matchingOrder) setSimOrderId(matchingOrder.id);
                  }}
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-medium text-[#242321] outline-none focus:border-[#242321]"
                >
                  <option value="">Select a registered client…</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Related Order Ref *
                  </label>
                  <select
                    required
                    value={simOrderId}
                    onChange={(e) => setSimOrderId(e.target.value)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-medium text-[#242321] outline-none focus:border-[#242321]"
                  >
                    <option value="">Select order…</option>
                    {orders.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.id} — {o.productName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Channel *
                  </label>
                  <select
                    value={simChannel}
                    onChange={(e) => setSimChannel(e.target.value as CommunicationChannel)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-medium text-[#242321] outline-none focus:border-[#242321]"
                  >
                    <option value="WhatsApp">WhatsApp Business</option>
                    <option value="Email">Transactional Email</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[#6B6256]">
                    Select Message Template
                  </label>
                </div>
                <div className="space-y-1.5 mb-2">
                  {templateOptions.map((tpl, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setSimTemplate(tpl)}
                      className="w-full text-left p-2 rounded-lg border border-[#E8E5DF] text-[11px] text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321] transition-colors"
                    >
                      {tpl}
                    </button>
                  ))}
                </div>

                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Message Content *
                </label>
                <textarea
                  rows={3}
                  required
                  value={simTemplate}
                  onChange={(e) => setSimTemplate(e.target.value)}
                  placeholder="Type simulated message or choose a template above…"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl p-3 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E8E5DF]">
                <button
                  type="button"
                  onClick={() => setShowSimulateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B6256] hover:bg-[#F7F5F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors"
                >
                  Send Simulated Notification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
