import { ReactNode } from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  trend?: string;
  icon: ReactNode;
}

export default function MetricCard({ label, value, trend, icon }: MetricCardProps) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-[#E8E5DF] flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span className="text-sm font-medium text-[#A69B8B]">{label}</span>
        <div className="text-[#DED5C8]">{icon}</div>
      </div>
      <div>
        <span className="text-3xl font-bold text-[#242321]">{value}</span>
      </div>
      {trend && (
        <span className="text-xs text-[#A69B8B]">{trend}</span>
      )}
    </div>
  );
}
