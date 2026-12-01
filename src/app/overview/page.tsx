'use client';

import { ShoppingBag, Clock, Truck, AlertCircle } from 'lucide-react';
import MetricCard from '@/components/overview/MetricCard';
import StatusChart from '@/components/overview/StatusChart';
import RecentOrdersTable from '@/components/overview/RecentOrdersTable';
import UpcomingDeliveries from '@/components/overview/UpcomingDeliveries';
import UrgentRequestsPanel from '@/components/overview/UrgentRequestsPanel';
import ActivityTimeline from '@/components/overview/ActivityTimeline';
import { useFebonic } from '@/context/FebonicContext';

export default function OverviewPage() {
  const { orders, urgentRequests } = useFebonic();

  const totalOrders = orders.length;
  const inProduction = orders.filter((o) => o.status === 'In Production').length;
  const shippedOrDelivered = orders.filter(
    (o) => o.status === 'Shipped' || o.status === 'Delivered'
  ).length;
  const urgentPending = urgentRequests.filter((r) => r.status === 'Pending').length;

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#E8E5DF] pb-5">
        <div>
          <span className="text-[11px] font-semibold tracking-widest text-[#A69B8B] uppercase">
            Executive Summary
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-[#242321] tracking-tight mt-0.5">
            Operations Overview
          </h1>
          <p className="text-sm text-[#A69B8B] mt-1">
            Real-time atelier production, client consignments & urgent delivery queue.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E8E5DF] text-xs font-medium text-[#242321]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Atelier Live Ops
          </span>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Orders"
          value={totalOrders}
          trend="+3 this month"
          icon={<ShoppingBag size={20} />}
        />
        <MetricCard
          label="In Production"
          value={inProduction}
          trend="Bespoke workshops"
          icon={<Clock size={20} />}
        />
        <MetricCard
          label="Shipped / Delivered"
          value={shippedOrDelivered}
          trend="Client consignments"
          icon={<Truck size={20} />}
        />
        <MetricCard
          label="Urgent Pending"
          value={urgentPending}
          trend={urgentPending > 0 ? 'Requires attention' : 'All clear'}
          icon={<AlertCircle size={20} />}
        />
      </div>

      {/* Chart + Urgent Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <StatusChart />
        </div>
        <div className="lg:col-span-1">
          <UrgentRequestsPanel />
        </div>
      </div>

      {/* Recent Orders */}
      <RecentOrdersTable />

      {/* Upcoming Deliveries + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UpcomingDeliveries />
        </div>
        <div className="lg:col-span-1">
          <ActivityTimeline />
        </div>
      </div>
    </div>
  );
}
