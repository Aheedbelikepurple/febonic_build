'use client';

import { useFebonic } from '@/context/FebonicContext';
import { ActivityEntry } from '@/types';

interface FlatEntry extends ActivityEntry {
  orderId: string;
}

function formatTime(ts: string) {
  try {
    const d = new Date(ts);
    return (
      d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) +
      ', ' +
      d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    );
  } catch {
    return ts;
  }
}

export default function ActivityTimeline() {
  const { orders } = useFebonic();

  const flat: FlatEntry[] = [];
  orders.forEach((o) => {
    (o.activityLog || []).forEach((entry) => {
      flat.push({ ...entry, orderId: o.id });
    });
  });

  const timeline = flat
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 7);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#E8E5DF] p-6 flex flex-col h-full">
      <div className="border-b border-[#E8E5DF] pb-3 mb-4">
        <h3 className="text-base font-semibold text-[#242321]">Recent Activity</h3>
        <p className="text-xs text-[#A69B8B] mt-0.5">Audit log & production milestones</p>
      </div>

      <div className="relative pl-5 space-y-4 flex-1">
        <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-[#E8E5DF]" />
        {timeline.map((entry, idx) => (
          <div key={idx} className="relative flex items-start gap-3 text-xs">
            <div className="absolute -left-5 mt-1 w-2.5 h-2.5 rounded-full bg-[#242321] border-2 border-white ring-2 ring-[#E8E5DF]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-semibold text-[#242321] truncate">{entry.action}</span>
                <span className="text-[10px] text-[#A69B8B] shrink-0">{formatTime(entry.timestamp)}</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#6B6256]">
                <span className="font-mono bg-[#F7F5F0] px-1.5 py-0.5 rounded border border-[#E8E5DF]">
                  {entry.orderId}
                </span>
                <span>by {entry.user}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
