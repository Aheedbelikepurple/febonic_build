'use client';

import Link from 'next/link';
import { Calendar, ArrowRight } from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';
import { OrderStatus } from '@/types';

const statusStyles: Record<OrderStatus, string> = {
  'Pending': 'bg-[#F7F5F0] text-[#6B6256] border-[#E8E5DF]',
  'In Production': 'bg-[#242321] text-white border-[#242321]',
  'Quality Check': 'bg-[#6B6256] text-white border-[#6B6256]',
  'Ready for Delivery': 'bg-[#DED5C8] text-[#242321] border-[#DED5C8]',
  'Shipped': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Delivered': 'bg-emerald-100 text-emerald-900 border-emerald-300',
  'Cancelled': 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function UpcomingDeliveries() {
  const { orders } = useFebonic();

  const upcoming = [...orders]
    .filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled')
    .sort((a, b) => new Date(a.expectedDelivery).getTime() - new Date(b.expectedDelivery).getTime())
    .slice(0, 4);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#E8E5DF] overflow-hidden">
      <div className="px-6 py-4 border-b border-[#E8E5DF] flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#242321]">Upcoming Deliveries</h3>
          <p className="text-xs text-[#A69B8B] mt-0.5">Scheduled white-glove transport & installations</p>
        </div>
        <Link
          href="/orders"
          className="text-xs font-semibold text-[#242321] hover:text-[#A69B8B] inline-flex items-center gap-1 transition-colors"
        >
          Manage Queue <ArrowRight size={13} />
        </Link>
      </div>
      <div className="divide-y divide-[#E8E5DF]">
        {upcoming.map((o) => (
          <div key={o.id} className="px-6 py-4 flex items-center justify-between hover:bg-[#F7F5F0]/50 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#F7F5F0] border border-[#E8E5DF] flex items-center justify-center text-[#242321]">
                <Calendar size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#242321]">{o.id}</span>
                  <span className="text-xs text-[#A69B8B]">•</span>
                  <span className="text-xs font-medium text-[#242321]">{o.customerName}</span>
                </div>
                <p className="text-xs text-[#6B6256] mt-0.5">{o.productName}</p>
              </div>
            </div>
            <div className="text-right flex items-center gap-4">
              <div className="hidden sm:block">
                <span className="text-xs font-semibold text-[#242321] block">
                  {new Date(o.expectedDelivery).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                <span className="text-[10px] text-[#A69B8B] block">{o.deliveryAddress.split(',')[0]}</span>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                  statusStyles[o.status] || 'bg-gray-100 text-gray-800'
                }`}
              >
                {o.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
