'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, Search, AlertCircle, CheckCircle2, ChevronRight, User, Settings as SettingsIcon, LogOut, Menu, X } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useFebonic } from '@/context/FebonicContext';

export default function TopNav({
  mobileOpen,
  onMenuToggle,
}: {
  mobileOpen: boolean;
  onMenuToggle: () => void;
}) {
  const router = useRouter();
  const { searchQuery, setSearchQuery, urgentRequests, orders } = useFebonic();
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);

  const pendingUrgent = urgentRequests.filter((r) => r.status === 'Pending').slice(0, 3);
  const recentShipped = orders.filter((o) => o.status === 'Shipped' || o.status === 'Ready for Delivery').slice(0, 2);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/orders?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-[#E8E5DF] flex items-center px-4 md:px-8 gap-4 sticky top-0 z-20">
      <button
        type="button"
        onClick={onMenuToggle}
        className="inline-flex md:hidden min-h-10 min-w-10 items-center justify-center rounded-xl text-[#6B6256] hover:bg-[#F7F5F0] transition-colors"
        aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={mobileOpen}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      {/* Global Search */}
      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2.5 bg-[#F7F5F0] border border-[#E8E5DF] rounded-xl px-3.5 py-2 flex-1 max-w-80 md:w-80 transition-all focus-within:border-[#A69B8B] focus-within:bg-white focus-within:shadow-sm">
        <Search size={15} className="text-[#A69B8B] flex-shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search orders, customers, products…"
          className="bg-transparent text-sm text-[#242321] placeholder:text-[#A69B8B] outline-none w-full"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-xs text-[#A69B8B] hover:text-[#242321]"
          >
            Clear
          </button>
        )}
      </form>

      <div className="flex-1" />

      {/* Notifications Dropdown */}
      <DropdownMenu open={showNotificationMenu} onOpenChange={setShowNotificationMenu}>
        <DropdownMenuTrigger className="relative p-2.5 rounded-xl text-[#A69B8B] hover:text-[#242321] hover:bg-[#F7F5F0] transition-colors outline-none cursor-pointer">
          <Bell size={19} />
          {pendingUrgent.length > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80 md:w-96 p-0 border-[#E8E5DF] rounded-xl shadow-xl bg-white overflow-hidden">
          <div className="p-4 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
            <div>
              <p className="text-sm font-semibold text-[#242321]">Operations Activity</p>
              <p className="text-xs text-[#A69B8B]">{pendingUrgent.length} urgent requests requiring review</p>
            </div>
            <Link
              href="/urgent-requests"
              onClick={() => setShowNotificationMenu(false)}
              className="text-xs font-medium text-[#242321] hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-[#E8E5DF] max-h-80 overflow-y-auto">
            {pendingUrgent.map((req) => (
              <Link
                key={req.id}
                href="/urgent-requests"
                onClick={() => setShowNotificationMenu(false)}
                className="block p-3.5 hover:bg-[#F7F5F0] transition-colors"
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 p-1 rounded-md bg-red-50 text-red-600 flex-shrink-0">
                    <AlertCircle size={14} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-[#242321] truncate">{req.customerName}</span>
                      <span className="text-[10px] text-red-600 bg-red-50 px-1.5 py-0.5 rounded font-medium">
                        {req.priority}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6256] line-clamp-1 mt-0.5">{req.description}</p>
                    <span className="text-[10px] text-[#A69B8B] mt-1 block">Order: {req.orderId} • {req.date}</span>
                  </div>
                </div>
              </Link>
            ))}

            {recentShipped.map((ord) => (
              <Link
                key={ord.id}
                href="/orders"
                onClick={() => setShowNotificationMenu(false)}
                className="block p-3.5 hover:bg-[#F7F5F0] transition-colors"
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 p-1 rounded-md bg-emerald-50 text-emerald-700 flex-shrink-0">
                    <CheckCircle2 size={14} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#242321]">{ord.id} — {ord.status}</p>
                    <p className="text-xs text-[#6B6256] line-clamp-1 mt-0.5">{ord.productName} for {ord.customerName}</p>
                    <span className="text-[10px] text-[#A69B8B] mt-1 block">Expected: {ord.expectedDelivery}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="p-2.5 bg-[#F7F5F0]/40 border-t border-[#E8E5DF] text-center">
            <Link
              href="/communications"
              onClick={() => setShowNotificationMenu(false)}
              className="text-xs text-[#6B6256] hover:text-[#242321] inline-flex items-center gap-1 font-medium"
            >
              Check automated notification logs <ChevronRight size={12} />
            </Link>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Profile Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-[#F7F5F0] transition-colors outline-none cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-[#242321] text-white text-xs font-medium flex items-center justify-center tracking-wider shadow-sm">
            AA
          </div>
          <div className="text-left hidden sm:block">
            <span className="text-sm font-semibold text-[#242321] block leading-tight">febnoic_owner</span>
            <span className="text-[11px] text-[#A69B8B] block">Executive Admin</span>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 p-1.5 border-[#E8E5DF] rounded-xl shadow-xl bg-white">
          <div className="px-3 py-2 border-b border-[#E8E5DF] mb-1">
            <p className="text-xs font-bold text-[#242321]">Febonic Design Studio</p>
            <p className="text-[11px] text-[#A69B8B] mt-0.5">ahmed@febonic.com</p>
          </div>
          <DropdownMenuItem
            onClick={() => router.push('/settings')}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#242321] rounded-lg hover:bg-[#F7F5F0] cursor-pointer"
          >
            <User size={14} className="text-[#A69B8B]" />
            Business Profile
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => router.push('/settings')}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#242321] rounded-lg hover:bg-[#F7F5F0] cursor-pointer"
          >
            <SettingsIcon size={14} className="text-[#A69B8B]" />
            Settings & Integrations
          </DropdownMenuItem>
          <DropdownMenuSeparator className="my-1 bg-[#E8E5DF]" />
          <DropdownMenuItem className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-600 rounded-lg hover:bg-red-50 cursor-pointer">
            <LogOut size={14} />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
