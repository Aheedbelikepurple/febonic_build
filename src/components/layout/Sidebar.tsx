'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Package,
  AlertCircle,
  MessageSquare,
  Bot,
  Globe2,
  Settings2,
  ListTodo,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const navItems = [
  { label: 'Overview', href: '/overview', icon: LayoutDashboard },
  { label: 'Command Center', href: '/operations', icon: ListTodo },
  { label: 'Agents', href: '/agents', icon: Bot },
  { label: 'Site Agent', href: '/site-agent', icon: Globe2 },
  { label: 'Orders', href: '/orders', icon: ShoppingBag },
  { label: 'Customers', href: '/customers', icon: Users },
  { label: 'Products', href: '/products', icon: Package },
  { label: 'Urgent Requests', href: '/urgent-requests', icon: AlertCircle },
  { label: 'Communications', href: '/communications', icon: MessageSquare },
  { label: 'Settings', href: '/settings', icon: Settings2 },
];

export default function Sidebar({ collapsed, mobileOpen, onToggle, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { urgentRequests } = useFebonic();
  const pendingUrgentCount = urgentRequests.filter((r) => r.status === 'Pending').length;

  return (
    <aside
      className={`flex flex-col bg-white border-r border-[#E8E5DF] h-screen sticky top-0 transition-all duration-300 ${collapsed ? 'w-60 md:w-[68px]' : 'w-60'
        } fixed md:sticky left-0 top-0 z-40 md:z-auto ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-[#E8E5DF]">
        {!collapsed && (
          <span className="text-[#242321] font-bold text-lg tracking-[0.2em] select-none">
            FEBONIC
          </span>
        )}
        {collapsed && (
          <span className="text-[#242321] font-bold text-lg tracking-widest mx-auto select-none">
            F
          </span>
        )}
        <button
          onClick={onToggle}
          className="ml-auto hidden md:inline-flex min-h-10 min-w-10 items-center justify-center rounded-md text-[#A69B8B] hover:bg-[#F7F5F0] transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
        <button
          onClick={onClose}
          className="inline-flex md:hidden min-h-10 min-w-10 items-center justify-center rounded-md text-[#A69B8B] hover:bg-[#F7F5F0] transition-colors"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-0.5 px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            const isUrgent = item.href === '/urgent-requests';

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group relative ${isActive
                      ? 'bg-[#242321] text-white'
                      : 'text-[#242321] hover:bg-[#DED5C8]/40'
                    }`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    size={18}
                    className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-[#A69B8B] group-hover:text-[#242321]'}`}
                  />
                  {!collapsed && (
                    <span className="text-sm font-medium flex-1">{item.label}</span>
                  )}
                  {isUrgent && pendingUrgentCount > 0 && !collapsed && (
                    <span className="ml-auto bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {pendingUrgentCount}
                    </span>
                  )}
                  {isUrgent && pendingUrgentCount > 0 && collapsed && (
                    <span className="absolute top-1 right-1 bg-red-500 text-white text-[9px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center">
                      {pendingUrgentCount}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Profile */}
      <div className={`border-t border-[#E8E5DF] p-3 flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 rounded-full bg-[#242321] text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">
          AA
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-[#242321] truncate">febnoic_owner</p>
            <p className="text-xs text-[#A69B8B]">Admin</p>
          </div>
        )}
      </div>
    </aside>
  );
}
