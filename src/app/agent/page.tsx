'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowUp,
  Bot,
  CheckCircle2,
  Clock3,
  Command,
  Package,
  Sparkles,
  User,
  XCircle,
} from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';

type Message = {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  records?: string[];
};
type PendingAction = { name: string; args: Record<string, unknown> };

const suggestedPrompts = [
  'What needs my attention today?',
  'Give me a production update',
  'Which orders are at risk?',
  'Tell me about Nour Al-Rashid',
];

export default function AgentPage() {
  const data = useFebonic();
  const ownerMode = usePathname() === '/agents';
  const prompts = ownerMode
    ? [
        'What needs my attention as the owner today?',
        'Give me a business-level production update',
        'Which orders or customers are at risk?',
        'What should I review with the operations team?',
      ]
    : suggestedPrompts;
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: ownerMode
        ? 'Good morning. I’m your Febonic owner partner. I can give you a clear view of business priorities, production, customers, and delivery risk.'
        : 'Good morning. I’m your Febonic operations partner. I can help you make sense of orders, production, customers, and delivery priorities.',
      records: ['Live workspace context connected', 'Orders, customers & catalogue ready'],
    },
  ]);
  const pendingUrgent = data.urgentRequests.filter((item) => item.status === 'Pending').length;
  const activeOrders = data.orders.filter((item) => !['Delivered', 'Cancelled'].includes(item.status)).length;
  const contextLabel = useMemo(() => data.orders.length ? 'Synced just now' : 'Connecting to workspace', [data.orders.length]);

  async function submitQuestion(question = input) {
    const trimmed = question.trim();
    if (!trimmed || isThinking) return;
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'user', content: trimmed }]);
    setPendingAction(null);
    setInput('');
    setIsThinking(true);

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-10).map(({ role, content }) => ({ role, content })),
          agentRole: ownerMode ? 'owner' : 'operations',
          context: {
            orders: data.orders,
            customers: data.customers,
            products: data.products,
            urgentRequests: data.urgentRequests,
            communications: data.communications,
          },
        }),
      });
      const result = await response.json() as { answer?: string; error?: string; confirmation?: PendingAction };
      if (!response.ok) throw new Error(result.error || 'The agent request failed.');
      setPendingAction(result.confirmation ?? null);
       setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', content: result.answer || 'I could not produce an answer.' }]);
    } catch (error) {
      setMessages((current) => [...current, {
         id: crypto.randomUUID(),
        role: 'assistant',
        content: error instanceof Error ? error.message : 'The agent is temporarily unavailable.',
      }]);
    } finally {
      setIsThinking(false);
    }
  }

  async function confirmAction() {
    if (!pendingAction || isThinking) return;
    setIsThinking(true);
    setPendingAction(null);
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmedAction: pendingAction }),
      });
      const result = await response.json() as { answer?: string; error?: string };
      if (!response.ok) throw new Error(result.error || 'The action failed.');
       setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', content: result.answer || 'The action completed.' }]);
    } catch (error) {
      setMessages((current) => [...current, {
         id: crypto.randomUUID(),
        role: 'assistant',
        content: error instanceof Error ? error.message : 'The action could not be completed.',
      }]);
    } finally {
      setIsThinking(false);
    }
  }

  return (
    <div className="max-w-[1400px] mx-auto pb-8">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-[#E8E5DF] pb-5 mb-6">
        <div>
           <span className="text-[11px] font-semibold tracking-widest text-[#A69B8B] uppercase">{ownerMode ? 'Your owner briefing partner' : 'Your operations partner'}</span>
           <h1 className="text-2xl md:text-3xl font-bold text-[#242321] tracking-tight mt-1">{ownerMode ? 'Owner Agent' : 'Febonic Agent'}</h1>
           <p className="text-sm text-[#A69B8B] mt-1">{ownerMode ? 'Get clear business-level answers grounded in the Febonic workspace.' : 'Ask questions in plain language. I’ll bring together the context behind your business.'}</p>
        </div>
        <div className="inline-flex items-center gap-2 self-start lg:self-auto rounded-full border border-[#E8E5DF] bg-white px-3 py-2 text-xs font-medium text-[#6B6256]">
          <span className={`w-2 h-2 rounded-full ${data.orders.length ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
          {contextLabel}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        <section className="bg-white border border-[#E8E5DF] rounded-2xl shadow-sm overflow-hidden min-h-[640px] flex flex-col">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E8E5DF]">
            <div className="w-10 h-10 rounded-xl bg-[#242321] text-white flex items-center justify-center"><Sparkles size={19} /></div>
             <div className="flex-1"><p className="text-sm font-semibold text-[#242321]">{ownerMode ? 'Owner intelligence' : 'Workspace intelligence'}</p><p className="text-xs text-[#A69B8B]">Grounded in your live Febonic data</p></div>
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-[#6B6256]"><Command size={13} /> Ask anything</div>
          </div>

          <div className="flex-1 p-5 md:p-7 space-y-6 overflow-y-auto max-h-[560px]">
            {messages.map((message) => (
              <div key={message.id} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                {message.role === 'assistant' && <div className="w-8 h-8 rounded-lg bg-[#F7F5F0] border border-[#E8E5DF] flex items-center justify-center shrink-0"><Bot size={16} className="text-[#6B6256]" /></div>}
                <div className={`max-w-[min(650px,85%)] ${message.role === 'user' ? 'items-end' : ''}`}>
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-6 whitespace-pre-line ${message.role === 'user' ? 'bg-[#242321] text-white rounded-br-md' : 'bg-[#F7F5F0] text-[#242321] rounded-bl-md'}`}>{message.content}</div>
                  {message.role === 'assistant' && pendingAction && message.id === messages[messages.length - 1]?.id && (
                    <div className="mt-3 rounded-xl border border-[#DED5C8] bg-[#FFFCF8] p-3">
                      <p className="text-xs font-semibold text-[#242321]">Confirmation required</p>
                      <p className="mt-1 text-xs text-[#6B6256]">
                        {pendingAction.name === 'send_customer_email'
                          ? 'This will send an external email to a customer.'
                          : 'This will update a Febonic workspace record.'}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={confirmAction} className="rounded-lg bg-[#242321] px-3 py-2 text-xs font-semibold text-white">
                          {pendingAction.name === 'send_customer_email' ? 'Send email' : 'Confirm change'}
                        </button>
                        <button type="button" onClick={() => setPendingAction(null)} className="rounded-lg border border-[#E8E5DF] bg-white px-3 py-2 text-xs font-semibold text-[#6B6256]">Cancel</button>
                      </div>
                    </div>
                  )}
                  {message.records && <div className="flex flex-wrap gap-2 mt-2">{message.records.map((record) => <span key={record} className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E5DF] bg-white px-2.5 py-1.5 text-[11px] text-[#6B6256]"><CheckCircle2 size={12} className="text-emerald-600" />{record}</span>)}</div>}
                </div>
                {message.role === 'user' && <div className="w-8 h-8 rounded-lg bg-[#DED5C8] flex items-center justify-center shrink-0"><User size={16} className="text-[#242321]" /></div>}
              </div>
            ))}
            {isThinking && <div className="flex gap-3"><div className="w-8 h-8 rounded-lg bg-[#F7F5F0] border border-[#E8E5DF] flex items-center justify-center"><Bot size={16} className="text-[#6B6256]" /></div><div className="bg-[#F7F5F0] rounded-2xl rounded-bl-md px-4 py-3 flex gap-1 items-center"><span className="w-1.5 h-1.5 rounded-full bg-[#A69B8B] animate-bounce" /><span className="w-1.5 h-1.5 rounded-full bg-[#A69B8B] animate-bounce [animation-delay:120ms]" /><span className="w-1.5 h-1.5 rounded-full bg-[#A69B8B] animate-bounce [animation-delay:240ms]" /></div></div>}
           </div>

          <div className="p-4 md:p-5 border-t border-[#E8E5DF] bg-[#F7F5F0]/60">
            <div className="flex items-end gap-2 bg-white border border-[#E8E5DF] rounded-xl p-2 focus-within:border-[#A69B8B] focus-within:shadow-sm transition-all">
              <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submitQuestion(); } }} placeholder="Ask about your business…" rows={1} className="flex-1 resize-none bg-transparent px-2 py-2 text-sm text-[#242321] placeholder:text-[#A69B8B] outline-none max-h-28" />
              <button type="button" onClick={() => submitQuestion()} disabled={!input.trim() || isThinking} aria-label="Send question" className="w-9 h-9 rounded-lg bg-[#242321] text-white flex items-center justify-center disabled:opacity-30 transition-opacity"><ArrowUp size={17} /></button>
            </div>
            <p className="text-[10px] text-[#A69B8B] mt-2 text-center">The agent uses your current workspace records. Always verify important decisions before acting.</p>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="bg-[#242321] text-white rounded-2xl p-5">
            <div className="flex items-center gap-2 text-[#DED5C8] mb-4"><Clock3 size={16} /><span className="text-[11px] uppercase tracking-widest font-semibold">Live pulse</span></div>
            <div className="grid grid-cols-2 gap-4"><div><p className="text-2xl font-bold">{activeOrders}</p><p className="text-xs text-[#A69B8B] mt-1">Active orders</p></div><div><p className="text-2xl font-bold">{pendingUrgent}</p><p className="text-xs text-[#A69B8B] mt-1">Urgent to review</p></div></div>
          </div>
           <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5"><p className="text-sm font-semibold text-[#242321] mb-3">Try asking</p><div className="space-y-2">{prompts.map((prompt) => <button key={prompt} type="button" onClick={() => submitQuestion(prompt)} className="w-full text-left rounded-lg border border-[#E8E5DF] px-3 py-2.5 text-xs text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321] transition-colors">{prompt}</button>)}</div></div>
          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5"><p className="text-sm font-semibold text-[#242321] mb-3">Go deeper</p><div className="space-y-2"><Link href="/orders" className="flex items-center gap-2 text-xs text-[#6B6256] hover:text-[#242321]"><Package size={14} /> Browse all orders</Link><Link href="/urgent-requests" className="flex items-center gap-2 text-xs text-[#6B6256] hover:text-[#242321]"><XCircle size={14} /> Review urgent requests</Link></div></div>
        </aside>
      </div>
    </div>
  );
}
