'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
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

export default function RecentOrdersTable() {
  const { orders } = useFebonic();

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
    .slice(0, 5);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#E8E5DF] overflow-hidden">
      <div className="px-6 py-4 border-b border-[#E8E5DF] flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#242321]">Recent Orders</h3>
          <p className="text-xs text-[#A69B8B] mt-0.5">Latest client purchases & consignment status</p>
        </div>
        <Link
          href="/orders"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#242321] hover:text-[#A69B8B] transition-colors"
        >
          View All Orders <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8E5DF] text-[#A69B8B] text-[11px] uppercase tracking-wider bg-[#F7F5F0]/60">
              <th className="text-left font-medium px-6 py-3">Order ID</th>
              <th className="text-left font-medium px-6 py-3">Client</th>
              <th className="text-left font-medium px-6 py-3">Product</th>
              <th className="text-left font-medium px-6 py-3">Amount</th>
              <th className="text-left font-medium px-6 py-3">Status</th>
              <th className="text-left font-medium px-6 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E5DF]">
            {recentOrders.map((o) => (
              <tr key={o.id} className="hover:bg-[#F7F5F0]/50 transition-colors">
                <td className="px-6 py-3.5 font-medium text-[#242321]">
                  <Link href={`/orders?selected=${o.id}`} className="hover:underline flex items-center gap-1.5">
                    {o.id}
                    {o.urgency === 'Urgent' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500" title="Urgent" />
                    )}
                  </Link>
                </td>
                <td className="px-6 py-3.5 text-[#242321] font-medium">{o.customerName}</td>
                <td className="px-6 py-3.5 text-[#6B6256]">{o.productName}</td>
                <td className="px-6 py-3.5 text-[#242321] font-medium">₹{o.totalAmount.toLocaleString('en-IN')}</td>
                <td className="px-6 py-3.5">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${
                      statusStyles[o.status] || 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {o.status}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-[#A69B8B] text-xs">
                  {new Date(o.orderDate).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
