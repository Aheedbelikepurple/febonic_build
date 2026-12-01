'use client';

import Link from 'next/link';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';
import { RequestPriority } from '@/types';

const priorityStyles: Record<RequestPriority, string> = {
  Low: 'bg-[#F7F5F0] text-[#6B6256] border-[#E8E5DF]',
  Normal: 'bg-blue-50 text-blue-700 border-blue-200',
  High: 'bg-amber-50 text-amber-700 border-amber-200',
  Critical: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function UrgentRequestsPanel() {
  const { urgentRequests } = useFebonic();
  const pending = urgentRequests.filter((r) => r.status === 'Pending');

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#E8E5DF] flex flex-col h-full">
      <div className="px-5 py-4 border-b border-[#E8E5DF] flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#242321]">Urgent Requests</h3>
          <p className="text-xs text-[#A69B8B] mt-0.5">Time-sensitive client queries</p>
        </div>
        <span className="text-xs bg-rose-50 border border-rose-200 text-rose-700 font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
          <AlertTriangle size={12} />
          {pending.length} Pending
        </span>
      </div>

      <div className="divide-y divide-[#E8E5DF] flex-1 overflow-y-auto max-h-[380px]">
        {pending.length === 0 ? (
          <div className="p-8 text-center text-[#A69B8B] text-xs">
            No pending urgent requests. All client queries resolved!
          </div>
        ) : (
          pending.map((req) => (
            <div key={req.id} className="p-4 hover:bg-[#F7F5F0]/60 transition-colors group">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className="text-xs font-semibold text-[#242321]">{req.customerName}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${priorityStyles[req.priority]}`}
                >
                  {req.priority}
                </span>
              </div>
              <p className="text-xs text-[#6B6256] line-clamp-2 leading-relaxed">{req.description}</p>
              <div className="flex items-center justify-between mt-3 text-[11px] text-[#A69B8B]">
                <span>Order #{req.orderId}</span>
                <Link
                  href="/urgent-requests"
                  className="font-medium text-[#242321] group-hover:underline inline-flex items-center gap-0.5"
                >
                  Review <ArrowRight size={11} />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-3 bg-[#F7F5F0]/50 border-t border-[#E8E5DF] text-center">
        <Link
          href="/urgent-requests"
          className="text-xs font-medium text-[#242321] hover:text-[#A69B8B] inline-flex items-center gap-1 transition-colors"
        >
          View all customer requests <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}
