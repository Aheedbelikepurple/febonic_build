'use client';

import { useState } from 'react';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { FebonicProvider, useFebonic } from '@/context/FebonicContext';
import { AlertTriangle, LoaderCircle, X } from 'lucide-react';

function DataStatusBanner() {
  const { isLoading, dataError } = useFebonic();

  if (!isLoading && !dataError) return null;

  return (
    <div className={`mb-4 flex items-start gap-3 rounded-xl border px-4 py-3 text-xs ${dataError ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-[#E8E5DF] bg-white text-[#6B6256]'}`} role="status">
      {dataError ? <AlertTriangle size={16} className="mt-0.5 shrink-0" /> : <LoaderCircle size={16} className="mt-0.5 shrink-0 animate-spin" />}
      <div>
        <p className="font-semibold">{dataError ? 'Workspace data could not be loaded' : 'Syncing workspace data…'}</p>
        <p className="mt-0.5 opacity-80">{dataError ? `${dataError} Showing empty workspace state until the connection is restored.` : 'The dashboard will update when the latest orders, customers, and communications arrive.'}</p>
      </div>
      {dataError && <X size={15} className="ml-auto mt-0.5 shrink-0 opacity-60" />}
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <FebonicProvider>
      <div className="flex h-screen overflow-hidden bg-[#F7F5F0]">
        {mobileOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 z-30 bg-[#242321]/35 backdrop-blur-[2px] md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
        <Sidebar
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggle={() => setCollapsed((c) => !c)}
          onClose={() => setMobileOpen(false)}
        />
        <div className="flex flex-col flex-1 overflow-hidden">
          <TopNav
            mobileOpen={mobileOpen}
            onMenuToggle={() => setMobileOpen((open) => !open)}
          />
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            <DataStatusBanner />
            {children}
          </main>
        </div>
      </div>
    </FebonicProvider>
  );
}
