import type { Badge } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface BadgeCardProps {
  badge: Badge;
  earned?: boolean;
}

export default function BadgeCard({ badge, earned = true }: BadgeCardProps) {
  return (
    <div className={cn(
      'flex flex-col items-center p-4 rounded-xl border text-center transition-all',
      earned
        ? 'bg-yellow-50 border-yellow-200 shadow-sm'
        : 'bg-gray-50 border-gray-200 opacity-50 grayscale'
    )}>
      <span className="text-3xl mb-2">{badge.icon ?? '🏅'}</span>
      <p className="text-sm font-semibold text-gray-900">{badge.nama}</p>
      {badge.deskripsi && (
        <p className="text-xs text-gray-500 mt-1">{badge.deskripsi}</p>
      )}
      {earned && badge.earned_at && (
        <p className="text-xs text-yellow-600 mt-2">{formatDate(badge.earned_at)}</p>
      )}
    </div>
  );
}
