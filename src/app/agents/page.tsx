'use client';

import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Headphones,
  MessageCircle,
  PackageSearch,
  Palette,
  Phone,
  RotateCcw,
  Send,
  ShieldCheck,
  Sofa,
  Sparkles,
  UserRound,
} from 'lucide-react';

type Journey = 'menu' | 'track' | 'service' | 'appointment' | 'human';
type Message = { id: string; role: 'assistant' | 'visitor'; text: string };

const menuOptions = [
  { id: 'track' as const, label: 'Track order', detail: 'Check a delivery or installation update', icon: PackageSearch },
  { id: 'service' as const, label: 'Service', detail: 'Repair, warranty, delivery or product support', icon: Headphones },
  { id: 'appointment' as const, label: 'Book appointment', detail: 'Design, measurements or showroom visits', icon: CalendarDays },
];

const welcome = 'Hi! I’m the Febonic assistant. How can I help you today?';

export default function AgentsPage() {
  const [journey, setJourney] = useState<Journey>('menu');
  const [messages, setMessages] = useState<Message[]>([{ id: 'welcome', role: 'assistant', text: welcome }]);
  const [input, setInput] = useState('');
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [completed, setCompleted] = useState(false);

  const prompts = useMemo(() => {
    if (journey === 'track') return ['Order number', 'Email address or phone number'];
    if (journey === 'service') return ['Your name', 'Phone number', 'Email address', 'Order number (or “not related”)', 'Service category', 'Describe the issue', 'Preferred contact method'];
    if (journey === 'appointment') return ['Your name', 'Phone number', 'Email address', 'City or location', 'Appointment type', 'Preferred date', 'Preferred time', 'Furniture or design requirements'];
    if (journey === 'human') return ['Your name', 'Phone number or email'];
    return [];
  }, [journey]);

  function addMessage(role: Message['role'], text: string) {
    setMessages((current) => [...current, { id: crypto.randomUUID(), role, text }]);
  }

  function startJourney(next: Exclude<Journey, 'menu'>) {
    setJourney(next);
    setStep(0);
    setDraft({});
    setCompleted(false);
    const opening = next === 'track'
      ? 'I can help check that. What is your order number?'
      : next === 'service'
        ? 'I can help with repair, installation, warranty, returns, delivery issues, product issues, or other support. What is your name?'
        : next === 'appointment'
          ? 'What would you like to book? I can help with design, custom furniture, showroom visits, measurements, or another appointment.'
          : 'I’ll pass this to the Febonic team so someone can follow up with you. What is your name?';
    addMessage('visitor', menuOptions.find((option) => option.id === next)?.label ?? 'Talk to a human');
    addMessage('assistant', opening);
  }

  function submitAnswer(value = input) {
    const answer = value.trim();
    if (!answer || completed) return;
    addMessage('visitor', answer);
    setDraft((current) => ({ ...current, [prompts[step] ?? `answer-${step}`]: answer }));
    setInput('');
    const nextStep = step + 1;
    if (nextStep < prompts.length) {
      setStep(nextStep);
      addMessage('assistant', prompts[nextStep] === 'Order number (or “not related”)'
        ? 'What is the order number, if this is related to an order? You can also say “not related”.'
        : `What is your ${prompts[nextStep].toLowerCase()}?`);
      return;
    }
    setCompleted(true);
    const collected = Object.entries({ ...draft, [prompts[step] ?? `answer-${step}`]: answer })
      .map(([label, value]) => `${label}: ${value}`)
      .join('\n');
    addMessage('assistant', journey === 'track'
      ? 'Thanks. I’m ready to check the order once order lookup is connected. I won’t show any order details until the order number and contact details are verified.'
      : journey === 'appointment'
        ? 'Thanks. I’ll check availability before confirming a time. Your appointment request is ready for review.'
        : journey === 'human'
          ? 'Thanks. I’ll pass this to the Febonic team so someone can follow up with you.'
          : `Thanks. Your service request is ready for review. I’ll only submit it after you confirm the details.\n\nHere’s what I have:\n${collected}`);
  }

  function reset() {
    setJourney('menu');
    setStep(0);
    setDraft({});
    setCompleted(false);
    setInput('');
    setMessages([{ id: crypto.randomUUID(), role: 'assistant', text: welcome }]);
  }

  const currentPrompt = prompts[step];
  const showMenu = journey === 'menu' || completed;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-8">
      <header className="flex flex-col gap-4 border-b border-[#E8E5DF] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A69B8B]">Customer experience</span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#242321] md:text-3xl">Agents</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#A69B8B]">Build and preview the Febonic Living customer support assistant.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Draft agent · Prototype mode
        </div>
      </header>

      <section className="flex flex-col gap-4 rounded-2xl border border-[#DED5C8] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A69B8B]">Agent deployment</span>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-[#242321]">Agent on site agent</h2>
          <p className="mt-1 text-xs text-[#6B6256]">Customer support agent ready to be connected to the Febonic website.</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F7F5F0] px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#6B6256]">
          <span className="h-2 w-2 rounded-full bg-amber-400" /> Setup pending
        </span>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[290px_minmax(0,1fr)_290px]">
        <aside className="space-y-4">
          <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#242321] text-white"><Bot size={21} /></div>
              <div><p className="text-sm font-semibold text-[#242321]">Febonic Living</p><p className="text-xs text-[#A69B8B]">Customer support agent</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-[#6B6256]">A warm, concise assistant for orders, service requests, and appointments.</p>
          </div>
          <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-[#A69B8B]">Supported journeys</p>
            <div className="space-y-2">
              {menuOptions.map((option) => {
                const Icon = option.icon;
                return <button key={option.id} type="button" onClick={() => startJourney(option.id)} className="flex min-h-12 w-full items-center gap-3 rounded-xl p-2.5 text-left hover:bg-[#F7F5F0]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7F5F0] text-[#6B6256]"><Icon size={16} /></span>
                  <span className="min-w-0"><span className="block text-xs font-semibold text-[#242321]">{option.label}</span><span className="block text-[10px] leading-4 text-[#A69B8B]">{option.detail}</span></span>
                </button>;
              })}
            </div>
          </div>
        </aside>

        <section className="flex min-h-[680px] flex-col overflow-hidden rounded-2xl border border-[#E8E5DF] bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#E8E5DF] px-5 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F5F0] text-[#242321]"><Sofa size={19} /></div>
            <div className="flex-1"><p className="text-sm font-semibold text-[#242321]">Live preview</p><p className="text-xs text-[#A69B8B]">What your website visitors will see</p></div>
            <button type="button" onClick={reset} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#E8E5DF] px-3 text-xs font-medium text-[#6B6256] hover:bg-[#F7F5F0]"><RotateCcw size={13} /> Reset</button>
          </div>
          <div className="flex flex-1 flex-col bg-[#FCFBF9]">
            <div className="flex-1 space-y-5 overflow-y-auto p-5 md:p-8">
              <div className="mx-auto flex max-w-[620px] items-center gap-3 border-b border-[#E8E5DF] pb-4"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#242321] text-white"><Bot size={17} /></div><div><p className="text-sm font-semibold text-[#242321]">Febonic assistant</p><p className="text-[11px] text-[#A69B8B]">Typically replies instantly</p></div><span className="ml-auto flex items-center gap-1 text-[10px] text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online</span></div>
              <div className="mx-auto max-w-[620px] space-y-4">
                {messages.map((message) => <div key={message.id} className={`flex gap-3 ${message.role === 'visitor' ? 'justify-end' : ''}`}>
                  {message.role === 'assistant' && <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E8E5DF] bg-white"><Bot size={14} className="text-[#6B6256]" /></div>}
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 whitespace-pre-line ${message.role === 'visitor' ? 'rounded-br-md bg-[#242321] text-white' : 'rounded-bl-md border border-[#E8E5DF] bg-white text-[#242321]'}`}>{message.text}</div>
                  {message.role === 'visitor' && <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#DED5C8]"><UserRound size={14} /></div>}
                </div>)}
                {showMenu && !completed && <div className="grid gap-2 sm:grid-cols-3">
                  {menuOptions.map((option) => <button key={option.id} type="button" onClick={() => startJourney(option.id)} className="group flex min-h-16 items-center justify-between rounded-xl border border-[#DED5C8] bg-white px-3 text-left text-xs font-semibold text-[#242321] hover:border-[#242321]"><span className="flex items-center gap-2"><option.icon size={16} className="text-[#A69B8B]" />{option.label}</span><ChevronRight size={14} className="text-[#A69B8B] transition-transform group-hover:translate-x-0.5" /></button>)}
                  <p className="col-span-full text-center text-[11px] text-[#A69B8B]">Need a person? You can ask to talk to a human at any time.</p>
                </div>}
                {completed && <div className="space-y-3 rounded-xl border border-[#DED5C8] bg-[#FFFCF8] p-4"><p className="text-xs font-semibold text-[#242321]">{journey === 'track' ? 'Order lookup is not connected yet' : journey === 'appointment' ? 'Appointment request preview' : journey === 'human' ? 'Human support handoff preview' : 'Service request preview'}</p>{journey !== 'track' && journey !== 'human' && <p className="text-xs leading-5 text-[#6B6256]">The agent will show a final summary and ask for explicit confirmation before it submits or books anything.</p>}<button type="button" onClick={reset} className="inline-flex items-center gap-2 text-xs font-semibold text-[#242321]"><ArrowLeft size={13} /> Return to main menu</button></div>}
              </div>
            </div>
            <div className="border-t border-[#E8E5DF] bg-[#F7F5F0]/60 p-4 md:p-5">
              <div className="mx-auto max-w-[620px]">
                {currentPrompt && !completed && <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#A69B8B]">Next · {currentPrompt}</p>}
                <div className="flex items-end gap-2 rounded-xl border border-[#E8E5DF] bg-white p-2 focus-within:border-[#A69B8B]">
                  <input value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') submitAnswer(); }} disabled={!currentPrompt || completed} placeholder={completed ? 'Choose an option to continue' : currentPrompt ? `Type your ${currentPrompt.toLowerCase()}…` : 'Choose an option above…'} className="min-h-9 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-[#A69B8B] disabled:cursor-not-allowed" />
                  <button type="button" onClick={() => submitAnswer()} disabled={!input.trim() || !currentPrompt || completed} aria-label="Send response" className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#242321] text-white disabled:opacity-30"><Send size={15} /></button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl bg-[#242321] p-5 text-white">
            <div className="mb-4 flex items-center gap-2 text-[#DED5C8]"><Sparkles size={16} /><span className="text-[10px] font-semibold uppercase tracking-widest">Agent guardrails</span></div>
            <div className="space-y-3 text-xs leading-5 text-[#DED5C8]"><p className="flex gap-2"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-300" />Never invents status, dates, prices or records.</p><p className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-emerald-300" />Confirms before submitting or booking.</p><p className="flex gap-2"><Headphones size={15} className="mt-0.5 shrink-0 text-emerald-300" />Always offers human support.</p></div>
          </div>
          <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
            <p className="mb-3 text-sm font-semibold text-[#242321]">Human handoff</p>
            <p className="text-xs leading-5 text-[#6B6256]">Visitors can ask for a person at any time. The agent collects only the minimum contact details needed for a follow-up.</p>
            <button type="button" onClick={() => startJourney('human')} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#E8E5DF] px-3 text-xs font-semibold text-[#242321] hover:bg-[#F7F5F0]"><Phone size={14} /> Test handoff</button>
          </div>
          <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
            <p className="mb-3 text-sm font-semibold text-[#242321]">Ready for connection</p>
            <div className="space-y-2 text-xs text-[#6B6256]"><p className="flex items-center gap-2"><CircleHelp size={14} /> Order lookup tool</p><p className="flex items-center gap-2"><MessageCircle size={14} /> Service request tool</p><p className="flex items-center gap-2"><Clock3 size={14} /> Appointment availability</p><p className="flex items-center gap-2"><Palette size={14} /> Approved knowledge base</p></div>
            <p className="mt-4 border-t border-[#E8E5DF] pt-3 text-[10px] leading-4 text-[#A69B8B]">This preview does not submit live requests or reveal customer data.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
