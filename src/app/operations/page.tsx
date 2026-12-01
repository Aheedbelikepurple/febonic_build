'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock3,
  FileCheck2,
  ListTodo,
  MessageCircle,
  Package,
  Plus,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';

type Task = { id: string; title: string; meta: string; priority: 'High' | 'Normal'; done: boolean };

const initialTasks: Task[] = [
  { id: 'task-1', title: 'Confirm white-glove delivery window for ORD-001', meta: 'Nour Al-Rashid · Today', priority: 'High', done: false },
  { id: 'task-2', title: 'Review CITES documentation for ORD-008', meta: 'Export paperwork · Today', priority: 'High', done: false },
  { id: 'task-3', title: 'Share quality-check update with the workshop', meta: 'Palermo Dining Table · Tomorrow', priority: 'Normal', done: false },
];

const stageStyles: Record<string, string> = {
  Pending: 'bg-[#F7F5F0] text-[#6B6256]',
  'In Production': 'bg-[#EEF0FF] text-indigo-700',
  'Quality Check': 'bg-amber-50 text-amber-700',
  'Ready for Delivery': 'bg-emerald-50 text-emerald-700',
  Shipped: 'bg-sky-50 text-sky-700',
};

function dateLabel(value: string) {
  if (!value) return 'No date';
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function OperationsPage() {
  const { orders, customers, urgentRequests, communications } = useFebonic();
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [taskTitle, setTaskTitle] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id ?? '');
  const [showTaskForm, setShowTaskForm] = useState(false);

  const activeOrders = orders.filter((order) => !['Delivered', 'Cancelled'].includes(order.status));
  const urgentPending = urgentRequests.filter((request) => request.status === 'Pending');
  const overdueOrders = activeOrders.filter((order) => order.expectedDelivery && order.expectedDelivery < '2026-11-21');
  const selectedCustomer = customers.find((customer) => customer.id === selectedCustomerId) ?? customers[0];
  const customerOrders = selectedCustomer ? orders.filter((order) => order.customerId === selectedCustomer.id) : [];
  const customerMessages = selectedCustomer ? communications.filter((communication) => communication.customerId === selectedCustomer.id) : [];
  const productionStages = ['Pending', 'In Production', 'Quality Check', 'Ready for Delivery'];
  const incompleteTasks = tasks.filter((task) => !task.done).length;

  const briefing = (() => {
    const parts: string[] = [];
    if (urgentPending.length) parts.push(`${urgentPending.length} urgent request${urgentPending.length === 1 ? '' : 's'} need review`);
    if (overdueOrders.length) parts.push(`${overdueOrders.length} active order${overdueOrders.length === 1 ? ' is' : 's are'} past the expected date`);
    if (incompleteTasks) parts.push(`${incompleteTasks} internal task${incompleteTasks === 1 ? ' is' : 's are'} open`);
    return parts.length ? parts.join('. ') + '.' : 'The workspace is clear. No urgent operational blockers are currently flagged.';
  })();

  function addTask() {
    const title = taskTitle.trim();
    if (!title) return;
    setTasks((current) => [{ id: crypto.randomUUID(), title, meta: 'Added just now · Operations', priority: 'Normal', done: false }, ...current]);
    setTaskTitle('');
    setShowTaskForm(false);
  }

  function toggleTask(id: string) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-8">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-[#E8E5DF] pb-5">
        <div><span className="text-[11px] font-semibold tracking-widest text-[#A69B8B] uppercase">Daily command center</span><h1 className="text-2xl md:text-3xl font-bold text-[#242321] tracking-tight mt-1">Operations</h1><p className="text-sm text-[#A69B8B] mt-1">Turn the day’s data into clear priorities for the team.</p></div>
        <Link href="/agent" className="inline-flex items-center gap-2 self-start rounded-full border border-[#E8E5DF] bg-white px-3.5 py-2.5 text-xs font-medium text-[#242321] hover:bg-[#F7F5F0]"><Sparkles size={14} /> Ask the agent <ArrowRight size={13} /></Link>
      </div>

      <section className="rounded-2xl bg-[#242321] text-white p-5 md:p-6"><div className="flex flex-col md:flex-row md:items-start gap-4"><div className="w-10 h-10 rounded-xl bg-[#DED5C8] text-[#242321] flex items-center justify-center shrink-0"><Sparkles size={19} /></div><div className="flex-1"><p className="text-[11px] text-[#DED5C8] uppercase tracking-widest font-semibold">Morning briefing</p><p className="text-lg font-semibold mt-1">Here’s what deserves attention first.</p><p className="text-sm text-white/65 mt-2 leading-6">{briefing}</p></div><Link href="/agent" className="inline-flex items-center gap-1.5 text-xs text-[#DED5C8] hover:text-white">Get a deeper briefing <ArrowRight size={13} /></Link></div></section>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4"><Metric icon={<AlertTriangle size={17} />} label="Urgent review" value={urgentPending.length} tone="red" /><Metric icon={<Clock3 size={17} />} label="Past delivery date" value={overdueOrders.length} tone="amber" /><Metric icon={<Package size={17} />} label="In production" value={orders.filter((order) => order.status === 'In Production').length} tone="blue" /><Metric icon={<ListTodo size={17} />} label="Open team tasks" value={incompleteTasks} tone="neutral" /></div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1fr] gap-6">
        <section className="bg-white border border-[#E8E5DF] rounded-2xl p-5"><div className="flex items-center justify-between mb-4"><div><p className="text-sm font-semibold text-[#242321]">Tasks & approvals</p><p className="text-xs text-[#A69B8B] mt-1">Keep follow-ups visible and owned.</p></div><button type="button" onClick={() => setShowTaskForm((open) => !open)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#242321] text-white px-3 py-2 text-xs font-medium"><Plus size={13} /> Add task</button></div>{showTaskForm && <div className="flex gap-2 mb-4"><input autoFocus value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addTask(); }} placeholder="What needs to be done?" className="min-w-0 flex-1 rounded-lg border border-[#E8E5DF] px-3 py-2 text-xs outline-none focus:border-[#A69B8B]" /><button type="button" onClick={addTask} className="rounded-lg bg-[#242321] px-3 text-xs text-white">Save</button><button type="button" onClick={() => setShowTaskForm(false)} className="rounded-lg border border-[#E8E5DF] px-2 text-[#6B6256]"><X size={14} /></button></div>}<div className="space-y-2">{tasks.map((task) => <button key={task.id} type="button" onClick={() => toggleTask(task.id)} className="w-full flex items-start gap-3 rounded-xl border border-[#E8E5DF] p-3 text-left hover:bg-[#F7F5F0] transition-colors"><span className={`mt-0.5 ${task.done ? 'text-emerald-600' : 'text-[#A69B8B]'}`}>{task.done ? <CheckCircle2 size={17} /> : <Circle size={17} />}</span><span className="flex-1 min-w-0"><span className={`block text-xs font-medium ${task.done ? 'text-[#A69B8B] line-through' : 'text-[#242321]'}`}>{task.title}</span><span className="block text-[10px] text-[#A69B8B] mt-1">{task.meta}</span></span><span className={`text-[10px] px-2 py-1 rounded-full ${task.priority === 'High' ? 'bg-red-50 text-red-700' : 'bg-[#F7F5F0] text-[#6B6256]'}`}>{task.priority}</span></button>)}</div></section>

        <section className="bg-white border border-[#E8E5DF] rounded-2xl p-5"><div className="flex items-center justify-between mb-4"><div><p className="text-sm font-semibold text-[#242321]">Delivery watchlist</p><p className="text-xs text-[#A69B8B] mt-1">Orders that need a logistics decision.</p></div><Truck size={18} className="text-[#A69B8B]" /></div><div className="space-y-2">{activeOrders.slice().sort((a, b) => a.expectedDelivery.localeCompare(b.expectedDelivery)).slice(0, 5).map((order) => { const late = overdueOrders.some((item) => item.id === order.id); return <Link key={order.id} href={`/orders?selected=${order.id}`} className="flex items-center gap-3 rounded-xl border border-[#E8E5DF] p-3 hover:bg-[#F7F5F0] transition-colors"><span className={`w-8 h-8 rounded-lg flex items-center justify-center ${late ? 'bg-red-50 text-red-600' : 'bg-[#F7F5F0] text-[#6B6256]'}`}><CalendarDays size={15} /></span><span className="flex-1 min-w-0"><span className="block text-xs font-semibold text-[#242321]">{order.id} · {order.customerName}</span><span className="block text-[10px] text-[#A69B8B] mt-1">{order.productName} · due {dateLabel(order.expectedDelivery)}</span></span>{late ? <span className="text-[10px] text-red-600 font-medium">At risk</span> : <ChevronRight size={14} className="text-[#A69B8B]" />}</Link>})}</div></section>
      </div>

      <section className="bg-white border border-[#E8E5DF] rounded-2xl p-5"><div className="flex items-center justify-between mb-5"><div><p className="text-sm font-semibold text-[#242321]">Production board</p><p className="text-xs text-[#A69B8B] mt-1">A quick view of where every active order sits.</p></div><Link href="/orders" className="text-xs text-[#6B6256] hover:text-[#242321]">Manage orders <ArrowRight size={13} className="inline ml-1" /></Link></div><div className="grid grid-cols-1 md:grid-cols-4 gap-3">{productionStages.map((stage) => <div key={stage} className="rounded-xl bg-[#F7F5F0]/70 p-3 min-h-[140px]"><div className="flex items-center justify-between mb-3"><span className={`text-[10px] font-semibold uppercase tracking-wider rounded-full px-2 py-1 ${stageStyles[stage]}`}>{stage}</span><span className="text-[11px] text-[#A69B8B]">{activeOrders.filter((order) => order.status === stage).length}</span></div><div className="space-y-2">{activeOrders.filter((order) => order.status === stage).slice(0, 3).map((order) => <Link href={`/orders?selected=${order.id}`} key={order.id} className="block rounded-lg bg-white border border-[#E8E5DF] p-2.5 hover:border-[#A69B8B]"><p className="text-[11px] font-semibold text-[#242321]">{order.id}</p><p className="text-[10px] text-[#6B6256] mt-1 truncate">{order.productName}</p><p className="text-[10px] text-[#A69B8B] mt-1">{order.customerName}</p></Link>)}</div></div>)}</div></section>

      <section className="bg-white border border-[#E8E5DF] rounded-2xl p-5"><div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5"><div><p className="text-sm font-semibold text-[#242321]">Customer timeline</p><p className="text-xs text-[#A69B8B] mt-1">See the relationship behind the record.</p></div><select value={selectedCustomer?.id ?? ''} onChange={(event) => setSelectedCustomerId(event.target.value)} className="rounded-lg border border-[#E8E5DF] bg-white px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#A69B8B]">{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></div>{selectedCustomer ? <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6"><div className="rounded-xl bg-[#F7F5F0] p-4"><div className="w-10 h-10 rounded-full bg-[#242321] text-white flex items-center justify-center text-xs font-semibold">{selectedCustomer.name.split(' ').map((part) => part[0]).join('')}</div><p className="text-sm font-semibold text-[#242321] mt-3">{selectedCustomer.name}</p><p className="text-xs text-[#A69B8B] mt-1">{selectedCustomer.city} · {selectedCustomer.communicationPref}</p><div className="grid grid-cols-2 gap-3 mt-5"><div><p className="text-lg font-bold text-[#242321]">{customerOrders.length}</p><p className="text-[10px] text-[#A69B8B]">Orders</p></div><div><p className="text-lg font-bold text-[#242321]">{customerMessages.length}</p><p className="text-[10px] text-[#A69B8B]">Messages</p></div></div><Link href={`/customers?selected=${selectedCustomer.id}`} className="inline-flex items-center gap-1 text-xs text-[#242321] font-medium mt-5 hover:underline">Open profile <ArrowRight size={12} /></Link></div><div className="space-y-3">{customerOrders.slice(0, 3).map((order) => <TimelineRow key={`order-${order.id}`} icon={<Package size={14} />} title={`${order.id} · ${order.productName}`} detail={`${order.status} · due ${dateLabel(order.expectedDelivery)}`} />)}{customerMessages.slice(0, 3).map((message) => <TimelineRow key={`message-${message.id}`} icon={<MessageCircle size={14} />} title={`${message.channel} communication`} detail={`${message.status} · ${dateLabel(message.createdDate.slice(0, 10))}`} />)}{!customerOrders.length && !customerMessages.length && <p className="text-xs text-[#A69B8B] py-4">No timeline activity available yet.</p>}</div></div> : <p className="text-sm text-[#A69B8B]">No customer data available.</p>}</section>

      <div className="flex items-center gap-2 text-[11px] text-[#A69B8B]"><FileCheck2 size={14} /> Tasks created here are currently session-level until the tasks table and team permissions are connected.</div>
    </div>
  );
}

function Metric({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: 'red' | 'amber' | 'blue' | 'neutral' }) {
  const styles = { red: 'text-red-600 bg-red-50', amber: 'text-amber-700 bg-amber-50', blue: 'text-indigo-700 bg-indigo-50', neutral: 'text-[#6B6256] bg-[#F7F5F0]' };
  return <div className="bg-white border border-[#E8E5DF] rounded-xl p-4"><div className={`w-8 h-8 rounded-lg flex items-center justify-center ${styles[tone]}`}>{icon}</div><p className="text-2xl font-bold text-[#242321] mt-3">{value}</p><p className="text-xs text-[#A69B8B] mt-1">{label}</p></div>;
}

function TimelineRow({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) {
  return <div className="flex items-start gap-3 border-b border-[#E8E5DF] pb-3 last:border-b-0 last:pb-0"><span className="w-7 h-7 rounded-lg bg-[#F7F5F0] flex items-center justify-center text-[#6B6256] shrink-0">{icon}</span><div><p className="text-xs font-medium text-[#242321]">{title}</p><p className="text-[10px] text-[#A69B8B] mt-1">{detail}</p></div></div>;
}
