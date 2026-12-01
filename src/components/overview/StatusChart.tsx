'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useFebonic } from '@/context/FebonicContext';
import { OrderStatus } from '@/types';

const statusColors: Record<OrderStatus, string> = {
  'Pending': '#DED5C8',
  'In Production': '#242321',
  'Quality Check': '#6B6256',
  'Ready for Delivery': '#A69B8B',
  'Shipped': '#5B7D5B',
  'Delivered': '#4A6B4A',
  'Cancelled': '#C4A09A',
};

const statuses: OrderStatus[] = [
  'Pending',
  'In Production',
  'Quality Check',
  'Ready for Delivery',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export default function StatusChart() {
  const { orders } = useFebonic();

  const data = statuses.map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length,
    fill: statusColors[status],
  }));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#E8E5DF] p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h3 className="text-base font-semibold text-[#242321]">Order Status Distribution</h3>
          <p className="text-xs text-[#A69B8B] mt-0.5">Pipeline stage breakdown across all client orders</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-[#6B6256]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#242321]" /> Active
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5B7D5B]" /> Logistics
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DED5C8]" /> Pending
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
            <XAxis
              dataKey="status"
              tick={{ fontSize: 11, fill: '#6B6256' }}
              interval={0}
              angle={-20}
              textAnchor="end"
              axisLine={{ stroke: '#E8E5DF' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#A69B8B' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: '#F7F5F0' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const d = payload[0].payload;
                  return (
                    <div className="bg-[#242321] text-white text-xs px-3 py-2 rounded-lg shadow-md border border-white/10">
                      <p className="font-semibold">{d.status}</p>
                      <p className="text-white/80">{d.count} {d.count === 1 ? 'order' : 'orders'}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
