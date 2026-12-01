'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Check,
  Clock3,
  ExternalLink,
  Filter,
  Globe2,
  Headphones,
  History,
  Inbox,
  Info,
  MessageCircle,
  PackageSearch,
  Palette,
  Play,
  RefreshCw,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';

type Status = 'New' | 'In progress' | 'Resolved';
type Priority = 'Low' | 'Normal' | 'High';
type Capability = {
  id: string;
  name: string;
  description: string;
  future: string;
  enabled: boolean;
};
type Enquiry = {
  id: string;
  customer: string;
  channel: string;
  topic: string;
  message: string;
  status: Status;
  created: string;
  assigned: string;
};
type Handoff = {
  id: string;
  customer: string;
  reason: string;
  preview: string;
  priority: Priority;
  status: 'Needs attention' | 'Assigned' | 'Handled';
  created: string;
};
type ChatMessage = { id: string; role: 'assistant' | 'visitor'; text: string };

const capabilitiesSeed: Capability[] = [
  { id: 'discovery', name: 'Product discovery', description: 'Help visitors browse furniture by room, style, material or use.', future: 'Product catalogue search', enabled: true },
  { id: 'recommendations', name: 'Product recommendations', description: 'Suggest relevant pieces based on a visitor’s needs.', future: 'Catalogue + recommendation rules', enabled: true },
  { id: 'business', name: 'General business questions', description: 'Answer approved questions about Febonic Living and its services.', future: 'Approved knowledge base', enabled: true },
  { id: 'enquiries', name: 'Enquiry capture', description: 'Collect a concise customer question for the team to follow up.', future: 'Supabase customer enquiries', enabled: true },
  { id: 'appointments', name: 'Appointment requests', description: 'Collect consultation preferences without confirming a time.', future: 'Calendar provider', enabled: false },
  { id: 'tracking', name: 'Order tracking', description: 'Verify a customer before showing customer-facing order information.', future: 'Order verification + Supabase', enabled: false },
  { id: 'delivery', name: 'Delivery-status questions', description: 'Explain confirmed delivery information without making new promises.', future: 'Delivery records', enabled: false },
  { id: 'handoff', name: 'Human handoff', description: 'Escalate conversations that need staff attention.', future: 'Enquiry queue + team assignment', enabled: true },
];

const enquiriesSeed: Enquiry[] = [
  { id: 'ENQ-1042', customer: 'Maya Fernandes', channel: 'Website', topic: 'Custom sofa', message: 'I would like to understand the lead time for a curved sectional in linen.', status: 'New', created: 'Today, 10:42', assigned: 'Unassigned' },
  { id: 'ENQ-1041', customer: 'Omar Khalid', channel: 'Website', topic: 'Delivery question', message: 'Can someone help me understand the installation options for my dining table?', status: 'In progress', created: 'Today, 09:18', assigned: 'Aheed' },
  { id: 'ENQ-1039', customer: 'Sara Williams', channel: 'Website', topic: 'Design consultation', message: 'I need help choosing a finish that works with a warm neutral interior.', status: 'Resolved', created: 'Yesterday, 16:05', assigned: 'Nour' },
  { id: 'ENQ-1038', customer: 'Daniel Chen', channel: 'Website', topic: 'Warranty', message: 'Is repair support available for an older Febonic sideboard?', status: 'New', created: 'Yesterday, 13:27', assigned: 'Unassigned' },
];

const handoffsSeed: Handoff[] = [
  { id: 'HAND-208', customer: 'Maya Fernandes', reason: 'Custom order needs a specialist', preview: 'The visitor asked for a detailed sectional configuration and delivery estimate.', priority: 'High', status: 'Needs attention', created: 'Today, 10:44' },
  { id: 'HAND-207', customer: 'Omar Khalid', reason: 'Delivery question', preview: 'The visitor would like a team member to explain installation options.', priority: 'Normal', status: 'Assigned', created: 'Today, 09:20' },
  { id: 'HAND-206', customer: 'Lina Shah', reason: 'Customer requested a person', preview: 'I would prefer to speak with someone about a bespoke bedroom project.', priority: 'Normal', status: 'Handled', created: 'Yesterday, 15:32' },
];

const activitySeed = [
  { icon: MessageCircle, title: 'Agent answered a product question', detail: 'Recommended the Milano Sectional Sofa', time: '12 minutes ago' },
  { icon: Inbox, title: 'Customer submitted an enquiry', detail: 'ENQ-1042 · Maya Fernandes', time: '18 minutes ago' },
  { icon: Headphones, title: 'Conversation was escalated', detail: 'HAND-208 · Custom order needs a specialist', time: '20 minutes ago' },
  { icon: Play, title: 'Agent was switched to simulation mode', detail: 'No external messages are being sent', time: 'Today, 08:00' },
  { icon: RefreshCw, title: 'Knowledge source configuration changed', detail: 'Business information marked as connected', time: 'Yesterday, 17:20' },
];

const integrations = [
  { name: 'Website chat widget', access: 'Widget placement and visitor session identity', purpose: 'Embed the customer-facing assistant on the Febonic website.', icon: Globe2 },
  { name: 'OpenAI Responses API', access: 'Server-side API key and approved model configuration', purpose: 'Generate grounded customer-facing responses.', icon: Sparkles },
  { name: 'Supabase customer-agent tables', access: 'Server-side database access with RLS', purpose: 'Store enquiries, sessions, handoffs and verified lookups.', icon: Inbox },
  { name: 'Product catalogue', access: 'Read-only catalogue data and product images', purpose: 'Answer product questions and power discovery.', icon: PackageSearch },
  { name: 'Shopify or storefront platform', access: 'Scoped order and customer read access', purpose: 'Connect storefront orders for verified tracking.', icon: ExternalLink },
  { name: 'Email notifications', access: 'Approved sender and notification rules', purpose: 'Notify the team when an enquiry needs attention.', icon: MessageCircle },
  { name: 'WhatsApp handoff', access: 'Business account, templates and opt-in controls', purpose: 'Offer an approved follow-up channel.', icon: Headphones },
  { name: 'Appointment/calendar provider', access: 'Availability and booking permissions', purpose: 'Check availability before requesting or confirming appointments.', icon: Clock3 },
];

const suggestedActions = ['Shop furniture', 'Ask about a product', 'Track an order', 'Contact the team'];

export default function SiteAgentPage() {
  const [capabilities, setCapabilities] = useState(capabilitiesSeed);
  const [enquiries, setEnquiries] = useState(enquiriesSeed);
  const [handoffs, setHandoffs] = useState(handoffsSeed);
  const [enquiryFilter, setEnquiryFilter] = useState<'All' | Status>('All');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [selectedHandoff, setSelectedHandoff] = useState<Handoff | null>(null);
  const [chat, setChat] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'assistant', text: 'Hi! I’m the Febonic assistant. How can I help you today?' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [settings, setSettings] = useState({
    greeting: 'Hi! I’m the Febonic assistant. How can I help you today?',
    businessName: 'Febonic Living',
    hours: 'Monday–Saturday, 9:00 AM–6:00 PM',
    humanHandoff: true,
    confirmEnquiry: true,
    verifyOrder: true,
    deliveryPromises: false,
    orderChanges: false,
  });

  const filteredEnquiries = useMemo(
    () => enquiryFilter === 'All' ? enquiries : enquiries.filter((enquiry) => enquiry.status === enquiryFilter),
    [enquiries, enquiryFilter],
  );
  const openEnquiries = enquiries.filter((enquiry) => enquiry.status !== 'Resolved').length;
  const pendingHandoffs = handoffs.filter((handoff) => handoff.status === 'Needs attention').length;

  function toggleCapability(id: string) {
    setCapabilities((current) => current.map((capability) => capability.id === id ? { ...capability, enabled: !capability.enabled } : capability));
  }

  async function sendChat(text: string) {
    const visitorText = text.trim();
    if (!visitorText || isThinking) return;
    setChat((current) => [...current, { id: crypto.randomUUID(), role: 'visitor', text: visitorText }]);
    setChatInput('');
    setIsThinking(true);
    try {
      const response = await fetch('/api/site-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: visitorText,
          history: chat.slice(-10).map(({ role, text: content }) => ({ role: role === 'visitor' ? 'user' : 'assistant', content })),
        }),
      });
      const result = await response.json() as { answer?: string; sources?: string[]; error?: string };
      if (!response.ok) throw new Error(result.error || 'The Site Agent could not answer.');
      setChat((current) => [...current, {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `${result.answer || 'I could not find an answer.'}${result.sources?.length ? `\n\nSource: ${result.sources.join(', ')}` : ''}`,
      }]);
    } catch (error) {
      setChat((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', text: error instanceof Error ? error.message : 'The connected Site Agent is unavailable.' }]);
    } finally {
      setIsThinking(false);
    }
  }

  function resetChat() {
    setChat([{ id: crypto.randomUUID(), role: 'assistant', text: settings.greeting }]);
    setChatInput('');
  }

  function updateEnquiryStatus(id: string, status: Status) {
    setEnquiries((current) => current.map((enquiry) => enquiry.id === id ? { ...enquiry, status, assigned: status === 'New' ? 'Unassigned' : enquiry.assigned === 'Unassigned' ? 'Aheed' : enquiry.assigned } : enquiry));
    setSelectedEnquiry((current) => current?.id === id ? { ...current, status } : current);
  }

  function updateHandoff(id: string, action: 'assign' | 'handle') {
    const status = action === 'assign' ? 'Assigned' : 'Handled';
    setHandoffs((current) => current.map((handoff) => handoff.id === id ? { ...handoff, status } : handoff));
    setSelectedHandoff((current) => current?.id === id ? { ...current, status } : current);
  }

  function toggleSetting(key: 'humanHandoff' | 'confirmEnquiry' | 'verifyOrder' | 'deliveryPromises' | 'orderChanges') {
    setSettings((current) => ({ ...current, [key]: !current[key] }));
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-10">
      <header className="flex flex-col gap-4 border-b border-[#E8E5DF] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A69B8B]">Customer experience control</span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#242321] md:text-3xl">Site Agent</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#A69B8B]">Preview, configure and monitor the future customer-facing Febonic website agent.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Database connected · Simulation Mode for actions
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <SummaryCard label="Agent status" value="Draft" note="Simulation Mode" icon={<Bot size={17} />} />
        <SummaryCard label="Conversations today" value="24" note="+8% vs yesterday" icon={<MessageCircle size={17} />} trend="up" />
        <SummaryCard label="Open enquiries" value={openEnquiries} note="Mock queue" icon={<Inbox size={17} />} />
        <SummaryCard label="Pending handoffs" value={pendingHandoffs} note="Needs attention" icon={<Headphones size={17} />} />
        <SummaryCard label="Knowledge sources" value="2 / 6" note="Connected" icon={<Palette size={17} />} />
        <SummaryCard label="Last activity" value="12m" note="Product question" icon={<Clock3 size={17} />} />
      </section>

      <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="overflow-hidden rounded-2xl border border-[#E8E5DF] bg-white shadow-sm">
          <SectionHeader icon={<Globe2 size={17} />} eyebrow="Customer experience" title="Agent preview" action={<span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-800">Database connected</span>} />
          <div className="border-b border-[#E8E5DF] bg-[#FFFCF8] px-5 py-2.5 text-xs text-[#6B6256]"><Info size={13} className="mr-1.5 inline-block align-[-2px]" />Answers use current Febonic records. This preview does not send live messages or perform writes.</div>
          <div className="bg-[#FCFBF9] p-5 md:p-8">
            <div className="mx-auto max-w-[680px] overflow-hidden rounded-2xl border border-[#E8E5DF] bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-[#E8E5DF] px-4 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#242321] text-white"><Bot size={16} /></div>
                <div className="flex-1"><p className="text-sm font-semibold text-[#242321]">{settings.businessName}</p><p className="text-[10px] text-[#A69B8B]">Customer support assistant</p></div>
                <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Connected</span>
              </div>
              <div className="max-h-[370px] min-h-[300px] space-y-4 overflow-y-auto bg-[#FCFBF9] p-4">
                 {chat.map((message) => <div key={message.id} className={`flex gap-2.5 ${message.role === 'visitor' ? 'justify-end' : ''}`}>
                  {message.role === 'assistant' && <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E8E5DF] bg-white"><Bot size={13} className="text-[#6B6256]" /></div>}
                  <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-5 ${message.role === 'visitor' ? 'rounded-br-md bg-[#242321] text-white' : 'rounded-bl-md border border-[#E8E5DF] bg-white text-[#242321]'}`}>{message.text}</div>
                   {message.role === 'visitor' && <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#DED5C8]"><UserRound size={13} /></div>}
                 </div>)}
                 {isThinking && <div className="flex gap-2.5"><div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E8E5DF] bg-white"><Bot size={13} className="text-[#6B6256]" /></div><div className="rounded-2xl rounded-bl-md border border-[#E8E5DF] bg-white px-3.5 py-2.5 text-xs text-[#A69B8B]">Checking connected records…</div></div>}
              </div>
              <div className="border-t border-[#E8E5DF] p-3">
                <div className="mb-2 grid grid-cols-2 gap-2">
                  {suggestedActions.map((action) => <button key={action} type="button" onClick={() => void sendChat(action)} disabled={isThinking} className="min-h-9 rounded-lg border border-[#DED5C8] px-2 text-left text-[10px] font-semibold text-[#242321] hover:bg-[#F7F5F0] disabled:opacity-50">{action}</button>)}
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-[#E8E5DF] bg-white p-1.5">
                  <input value={chatInput} onChange={(event) => setChatInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') void sendChat(chatInput); }} aria-label="Site Agent message" placeholder="Ask about products in the connected catalogue…" className="min-w-0 flex-1 bg-transparent px-2 text-xs outline-none placeholder:text-[#A69B8B]" />
                  <button type="button" onClick={() => void sendChat(chatInput)} disabled={!chatInput.trim() || isThinking} aria-label="Send message to Site Agent" className="flex h-8 w-8 items-center justify-center rounded-md bg-[#242321] text-white disabled:opacity-30"><Send size={13} /></button>
                </div>
                <button type="button" onClick={resetChat} className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#6B6256] hover:text-[#242321]"><RefreshCw size={11} /> Reset conversation</button>
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#242321] p-5 text-white">
            <div className="mb-4 flex items-center gap-2 text-[#DED5C8]"><ShieldCheck size={16} /><span className="text-[10px] font-semibold uppercase tracking-widest">Simulation guardrails</span></div>
            <div className="space-y-3 text-xs leading-5 text-[#DED5C8]"><p className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-emerald-300" />No external messages are sent.</p><p className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-emerald-300" />Customer and order details stay verification-gated.</p><p className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-emerald-300" />Every future write will require approval.</p></div>
          </div>
          <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
            <p className="mb-3 text-sm font-semibold text-[#242321]">Preview checklist</p>
            <div className="space-y-2 text-xs text-[#6B6256]"><Checklist label="Welcome message configured" /><Checklist label="Suggested actions visible" /><Checklist label="Human handoff available" /><Checklist label="Order verification required" /></div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E8E5DF] bg-white">
        <SectionHeader icon={<Sparkles size={17} />} eyebrow="What it can do" title="Agent capabilities" action={<span className="text-[11px] text-[#A69B8B]">Local settings only</span>} />
        <div className="grid gap-3 p-5 md:grid-cols-2 xl:grid-cols-4">
          {capabilities.map((capability) => <CapabilityCard key={capability.id} capability={capability} onToggle={() => toggleCapability(capability.id)} />)}
        </div>
      </section>

      <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="rounded-2xl border border-[#E8E5DF] bg-white">
          <SectionHeader icon={<Settings2 size={17} />} eyebrow="Configuration" title="Behaviour and guardrails" action={<span className="text-[10px] uppercase tracking-wider text-[#A69B8B]">Not persisted</span>} />
          <div className="grid gap-5 p-5 md:grid-cols-2">
            <label className="md:col-span-2"><span className="mb-1.5 block text-xs font-semibold text-[#242321]">Greeting message</span><textarea value={settings.greeting} onChange={(event) => setSettings((current) => ({ ...current, greeting: event.target.value }))} rows={2} className="w-full resize-none rounded-lg border border-[#E8E5DF] px-3 py-2.5 text-xs outline-none focus:border-[#A69B8B]" /></label>
            <label><span className="mb-1.5 block text-xs font-semibold text-[#242321]">Business name</span><input value={settings.businessName} onChange={(event) => setSettings((current) => ({ ...current, businessName: event.target.value }))} className="w-full rounded-lg border border-[#E8E5DF] px-3 py-2.5 text-xs outline-none focus:border-[#A69B8B]" /></label>
            <label><span className="mb-1.5 block text-xs font-semibold text-[#242321]">Business hours</span><input value={settings.hours} onChange={(event) => setSettings((current) => ({ ...current, hours: event.target.value }))} className="w-full rounded-lg border border-[#E8E5DF] px-3 py-2.5 text-xs outline-none focus:border-[#A69B8B]" /></label>
            <div className="space-y-2 md:col-span-2">
              <GuardrailToggle label="Human handoff enabled" description="Let visitors ask for a person at any time." enabled={settings.humanHandoff} onToggle={() => toggleSetting('humanHandoff')} />
              <GuardrailToggle label="Confirm before creating an enquiry" description="Ask the visitor to review details before submitting." enabled={settings.confirmEnquiry} onToggle={() => toggleSetting('confirmEnquiry')} />
              <GuardrailToggle label="Verify before showing order details" description="Require order and contact verification before any lookup." enabled={settings.verifyOrder} onToggle={() => toggleSetting('verifyOrder')} />
              <GuardrailToggle label="Allow delivery-date promises" description="Keep disabled until confirmed delivery tools and approval rules exist." enabled={settings.deliveryPromises} onToggle={() => toggleSetting('deliveryPromises')} warning />
              <GuardrailToggle label="Allow order changes" description="Keep disabled until approved order mutation tools exist." enabled={settings.orderChanges} onToggle={() => toggleSetting('orderChanges')} warning />
            </div>
            <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-900 md:col-span-2"><AlertTriangle size={15} className="mt-0.5 shrink-0" />The last two controls are disabled by default. The agent must not promise delivery changes or modify orders without owner approval and verified tools.</div>
          </div>
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white">
          <SectionHeader icon={<Palette size={17} />} eyebrow="Approved context" title="Knowledge sources" />
          <div className="divide-y divide-[#E8E5DF]">
            {[
              ['Product catalogue', 'Connected', 'Today, 08:00'],
              ['Business information', 'Connected', 'Yesterday, 17:20'],
              ['Delivery policy', 'Disconnected', 'Not synced'],
              ['Service policy', 'Disconnected', 'Not synced'],
              ['Custom-order process', 'Disconnected', 'Not synced'],
              ['Frequently asked questions', 'Disconnected', 'Not synced'],
            ].map(([name, status, synced]) => <div key={name} className="flex items-center gap-3 px-5 py-3"><span className={`h-2 w-2 shrink-0 rounded-full ${status === 'Connected' ? 'bg-emerald-500' : 'bg-[#C9BFB1]'}`} /><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-[#242321]">{name}</p><p className="text-[10px] text-[#A69B8B]">{status} · {synced}</p></div><button type="button" className="text-[10px] font-semibold text-[#6B6256] hover:text-[#242321]">{status === 'Connected' ? 'Configure' : 'Coming soon'}</button></div>)}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E8E5DF] bg-white">
        <SectionHeader icon={<Inbox size={17} />} eyebrow="Mock customer queue" title="Enquiries" action={<div className="flex items-center gap-2"><Filter size={13} className="text-[#A69B8B]" /><select value={enquiryFilter} onChange={(event) => setEnquiryFilter(event.target.value as 'All' | Status)} aria-label="Filter enquiries by status" className="rounded-lg border border-[#E8E5DF] bg-white px-2 py-1.5 text-[11px] outline-none"><option>All</option><option>New</option><option>In progress</option><option>Resolved</option></select></div>} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left"><thead className="border-y border-[#E8E5DF] bg-[#FCFBF9] text-[10px] uppercase tracking-wider text-[#A69B8B]"><tr><th className="px-5 py-3 font-semibold">Enquiry</th><th className="px-3 py-3 font-semibold">Customer</th><th className="px-3 py-3 font-semibold">Topic</th><th className="px-3 py-3 font-semibold">Message</th><th className="px-3 py-3 font-semibold">Status</th><th className="px-3 py-3 font-semibold">Created</th><th className="px-5 py-3 font-semibold">Assigned</th></tr></thead><tbody className="divide-y divide-[#E8E5DF]">{filteredEnquiries.map((enquiry) => <tr key={enquiry.id} className="text-xs text-[#6B6256]"><td className="px-5 py-3.5 font-semibold text-[#242321]"><button type="button" onClick={() => setSelectedEnquiry(enquiry)} className="hover:underline">{enquiry.id}</button><span className="mt-1 block text-[10px] font-normal text-[#A69B8B]">{enquiry.channel}</span></td><td className="px-3 py-3.5">{enquiry.customer}</td><td className="px-3 py-3.5">{enquiry.topic}</td><td className="max-w-[260px] truncate px-3 py-3.5">{enquiry.message}</td><td className="px-3 py-3.5"><StatusPill status={enquiry.status} /></td><td className="whitespace-nowrap px-3 py-3.5">{enquiry.created}</td><td className="px-5 py-3.5">{enquiry.assigned}</td></tr>)}</tbody></table>
        </div>
        {filteredEnquiries.length === 0 && <p className="p-8 text-center text-xs text-[#A69B8B]">No enquiries match this filter.</p>}
      </section>

      <section className="rounded-2xl border border-[#E8E5DF] bg-white">
        <SectionHeader icon={<Headphones size={17} />} eyebrow="Staff attention" title="Human handoffs" action={<span className="text-[11px] text-[#A69B8B]">{pendingHandoffs} pending</span>} />
        <div className="grid gap-3 p-5 lg:grid-cols-3">{handoffs.map((handoff) => <div key={handoff.id} className="rounded-xl border border-[#E8E5DF] p-4"><div className="flex items-start justify-between gap-3"><div><button type="button" onClick={() => setSelectedHandoff(handoff)} className="text-xs font-semibold text-[#242321] hover:underline">{handoff.id}</button><p className="mt-1 text-xs text-[#6B6256]">{handoff.customer}</p></div><PriorityPill priority={handoff.priority} /></div><p className="mt-3 text-xs font-semibold text-[#242321]">{handoff.reason}</p><p className="mt-1 line-clamp-2 text-[11px] leading-5 text-[#A69B8B]">{handoff.preview}</p><div className="mt-4 flex items-center justify-between border-t border-[#E8E5DF] pt-3"><span className="text-[10px] text-[#A69B8B]">{handoff.created} · {handoff.status}</span><button type="button" onClick={() => updateHandoff(handoff.id, handoff.status === 'Needs attention' ? 'assign' : 'handle')} className="rounded-lg border border-[#E8E5DF] px-2.5 py-1.5 text-[10px] font-semibold text-[#242321] hover:bg-[#F7F5F0]">{handoff.status === 'Needs attention' ? 'Assign to owner' : handoff.status === 'Assigned' ? 'Mark handled' : 'Handled'}</button></div></div>)}</div>
      </section>

      <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_1fr]">
        <div className="rounded-2xl border border-[#E8E5DF] bg-white">
          <SectionHeader icon={<History size={17} />} eyebrow="What has happened" title="Conversation activity" />
          <div className="space-y-0 p-5">{activitySeed.map((event, index) => { const Icon = event.icon; return <div key={event.title} className="flex gap-3"><div className="flex flex-col items-center"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7F5F0] text-[#6B6256]"><Icon size={15} /></span>{index < activitySeed.length - 1 && <span className="my-1 h-full min-h-8 w-px bg-[#E8E5DF]" />}</div><div className="pb-5"><p className="text-xs font-semibold text-[#242321]">{event.title}</p><p className="mt-1 text-[11px] text-[#6B6256]">{event.detail}</p><p className="mt-1 text-[10px] text-[#A69B8B]">{event.time}</p></div></div>; })}</div>
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white">
          <SectionHeader icon={<ExternalLink size={17} />} eyebrow="Later, not connected" title="Future Integrations" />
          <div className="grid gap-2 p-5 sm:grid-cols-2">{integrations.map((integration) => { const Icon = integration.icon; return <div key={integration.name} className="rounded-xl border border-[#E8E5DF] p-3"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F7F5F0] text-[#6B6256]"><Icon size={14} /></span><p className="text-[11px] font-semibold text-[#242321]">{integration.name}</p></div><p className="mt-2 text-[10px] leading-4 text-[#6B6256]">{integration.purpose}</p><p className="mt-2 text-[10px] leading-4 text-[#A69B8B]"><span className="font-semibold text-[#6B6256]">Access:</span> {integration.access}</p><span className="mt-2 inline-flex rounded-full bg-[#F7F5F0] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#A69B8B]">Not connected</span></div>; })}</div>
        </div>
      </section>

      {(selectedEnquiry || selectedHandoff) && <DetailsDrawer enquiry={selectedEnquiry} handoff={selectedHandoff} onClose={() => { setSelectedEnquiry(null); setSelectedHandoff(null); }} onEnquiryStatus={updateEnquiryStatus} onHandoff={updateHandoff} />}
    </div>
  );
}

function SectionHeader({ icon, eyebrow, title, action }: { icon: React.ReactNode; eyebrow: string; title: string; action?: React.ReactNode }) {
  return <div className="flex items-center gap-3 border-b border-[#E8E5DF] px-5 py-4"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7F5F0] text-[#6B6256]">{icon}</div><div className="flex-1"><p className="text-[10px] font-semibold uppercase tracking-widest text-[#A69B8B]">{eyebrow}</p><h2 className="mt-0.5 text-sm font-bold text-[#242321]">{title}</h2></div>{action}</div>;
}

function SummaryCard({ label, value, note, icon, trend }: { label: string; value: string | number; note: string; icon: React.ReactNode; trend?: 'up' | 'down' }) {
  return <div className="rounded-xl border border-[#E8E5DF] bg-white p-4"><div className="flex items-center justify-between text-[#A69B8B]"><span className="text-[10px] font-semibold uppercase tracking-wider">{label}</span>{icon}</div><p className="mt-3 text-2xl font-bold tracking-tight text-[#242321]">{value}</p><p className="mt-1 flex items-center gap-1 text-[10px] text-[#A69B8B]">{trend === 'up' && <ArrowUpRight size={11} className="text-emerald-600" />}{trend === 'down' && <ArrowDownRight size={11} className="text-rose-600" />}{note}</p></div>;
}

function Checklist({ label }: { label: string }) {
  return <p className="flex items-center gap-2"><span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><Check size={10} /></span>{label}</p>;
}

function CapabilityCard({ capability, onToggle }: { capability: Capability; onToggle: () => void }) {
  return <div className="rounded-xl border border-[#E8E5DF] p-4"><div className="flex items-start justify-between gap-3"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7F5F0] text-[#6B6256]"><Sparkles size={14} /></div><button type="button" role="switch" aria-checked={capability.enabled} aria-label={`Toggle ${capability.name}`} onClick={onToggle} className={`relative h-6 w-11 rounded-full transition-colors ${capability.enabled ? 'bg-[#242321]' : 'bg-[#DED5C8]'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${capability.enabled ? 'left-6' : 'left-1'}`} /></button></div><p className="mt-3 text-xs font-semibold text-[#242321]">{capability.name}</p><p className="mt-1 min-h-10 text-[11px] leading-5 text-[#6B6256]">{capability.description}</p><div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E8E5DF] pt-3"><span className="rounded-full bg-[#F7F5F0] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#6B6256]">Simulated</span><span className="truncate text-[10px] text-[#A69B8B]" title={capability.future}>{capability.future}</span></div></div>;
}

function GuardrailToggle({ label, description, enabled, onToggle, warning }: { label: string; description: string; enabled: boolean; onToggle: () => void; warning?: boolean }) {
  return <div className={`flex items-center gap-3 rounded-xl border p-3 ${warning ? 'border-amber-200 bg-amber-50/50' : 'border-[#E8E5DF]'}`}><div className="min-w-0 flex-1"><p className="flex items-center gap-1.5 text-xs font-semibold text-[#242321]">{label}{warning && <AlertTriangle size={12} className="text-amber-600" />}</p><p className="mt-0.5 text-[10px] leading-4 text-[#A69B8B]">{description}</p></div><button type="button" role="switch" aria-checked={enabled} aria-label={`Toggle ${label}`} onClick={onToggle} className={`relative h-6 w-11 shrink-0 rounded-full ${enabled ? 'bg-[#242321]' : 'bg-[#DED5C8]'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white ${enabled ? 'left-6' : 'left-1'}`} /></button></div>;
}

function StatusPill({ status }: { status: Status }) {
  const styles: Record<Status, string> = { New: 'bg-sky-50 text-sky-700', 'In progress': 'bg-amber-50 text-amber-800', Resolved: 'bg-emerald-50 text-emerald-800' };
  return <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${styles[status]}`}>{status}</span>;
}

function PriorityPill({ priority }: { priority: Priority }) {
  const styles: Record<Priority, string> = { Low: 'bg-[#F7F5F0] text-[#6B6256]', Normal: 'bg-sky-50 text-sky-700', High: 'bg-rose-50 text-rose-700' };
  return <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${styles[priority]}`}>{priority}</span>;
}

function DetailsDrawer({ enquiry, handoff, onClose, onEnquiryStatus, onHandoff }: { enquiry: Enquiry | null; handoff: Handoff | null; onClose: () => void; onEnquiryStatus: (id: string, status: Status) => void; onHandoff: (id: string, action: 'assign' | 'handle') => void }) {
  return <div className="fixed inset-0 z-50 flex justify-end bg-[#242321]/30" role="dialog" aria-modal="true" aria-label="Site agent details" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><aside className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><span className="text-[10px] font-semibold uppercase tracking-widest text-[#A69B8B]">{enquiry ? 'Enquiry details' : 'Handoff details'}</span><h2 className="mt-1 text-xl font-bold text-[#242321]">{enquiry?.id ?? handoff?.id}</h2></div><button type="button" onClick={onClose} aria-label="Close details" className="flex h-10 w-10 items-center justify-center rounded-lg text-[#6B6256] hover:bg-[#F7F5F0]"><X size={17} /></button></div>{enquiry && <div className="mt-6 space-y-4"><Detail label="Customer" value={enquiry.customer} /><Detail label="Channel" value={enquiry.channel} /><Detail label="Topic" value={enquiry.topic} /><Detail label="Created" value={enquiry.created} /><div><p className="text-[10px] font-semibold uppercase tracking-wider text-[#A69B8B]">Message</p><p className="mt-2 rounded-xl bg-[#F7F5F0] p-3 text-sm leading-6 text-[#242321]">{enquiry.message}</p></div><div className="flex gap-2 border-t border-[#E8E5DF] pt-4"><button type="button" onClick={() => onEnquiryStatus(enquiry.id, 'In progress')} className="rounded-lg bg-[#242321] px-3 py-2 text-xs font-semibold text-white">Mark in progress</button><button type="button" onClick={() => onEnquiryStatus(enquiry.id, 'Resolved')} className="rounded-lg border border-[#E8E5DF] px-3 py-2 text-xs font-semibold text-[#242321]">Mark resolved</button></div></div>}{handoff && <div className="mt-6 space-y-4"><Detail label="Customer" value={handoff.customer} /><Detail label="Reason" value={handoff.reason} /><Detail label="Priority" value={handoff.priority} /><Detail label="Created" value={handoff.created} /><div><p className="text-[10px] font-semibold uppercase tracking-wider text-[#A69B8B]">Conversation preview</p><p className="mt-2 rounded-xl bg-[#F7F5F0] p-3 text-sm leading-6 text-[#242321]">{handoff.preview}</p></div><div className="flex gap-2 border-t border-[#E8E5DF] pt-4"><button type="button" onClick={() => onHandoff(handoff.id, 'assign')} className="rounded-lg bg-[#242321] px-3 py-2 text-xs font-semibold text-white">Assign to owner</button><button type="button" onClick={() => onHandoff(handoff.id, 'handle')} className="rounded-lg border border-[#E8E5DF] px-3 py-2 text-xs font-semibold text-[#242321]">Mark handled</button></div></div>}</aside></div>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><p className="text-[10px] font-semibold uppercase tracking-wider text-[#A69B8B]">{label}</p><p className="mt-1 text-sm font-medium text-[#242321]">{value}</p></div>;
}
