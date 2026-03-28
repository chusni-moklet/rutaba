import { cn } from '@/lib/utils';
import { type LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'yellow' | 'navy' | 'blue' | 'red';
  className?: string;
}

const colors = {
  yellow: { icon: 'text-[#1b2a4a]', iconBg: 'bg-[#fdf018]', text: 'text-[#1b2a4a]' },
  navy:   { icon: 'text-[#fdf018]', iconBg: 'bg-[#1b2a4a]', text: 'text-[#1b2a4a]' },
  blue:   { icon: 'text-blue-600',  iconBg: 'bg-blue-100',  text: 'text-blue-600' },
  red:    { icon: 'text-red-600',   iconBg: 'bg-red-100',   text: 'text-red-600' },
};

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'yellow', className }: StatCardProps) {
  const c = colors[color];
  return (
    <div className={cn('bg-white rounded-xl shadow-sm border border-gray-100 p-6', className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className={cn('text-xs mt-1', c.text)}>{subtitle}</p>}
        </div>
        <div className={cn('p-3 rounded-xl', c.iconBg)}>
          <Icon className={cn('w-6 h-6', c.icon)} />
        </div>
      </div>
    </div>
  );
}
