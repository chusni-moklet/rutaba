import { Card } from '@/components/ui/Card';
import LeaderboardClient from './LeaderboardClient';
import { Trophy } from 'lucide-react';

export default function LeaderboardPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl" style={{ backgroundColor: '#00BCD4' }}>
            <Trophy className="w-6 h-6" style={{ color: '#0D47A1' }} />
          </div>
          <div>
            <h1 className="page-title">Leaderboard Hafalan</h1>
            <p className="page-subtitle">10 besar santri terbaik — update realtime</p>
          </div>
        </div>
      </div>

      {/* Podium Top 3 */}
      <div className="flex items-end justify-center gap-3 px-4">
        {/* 2nd */}
        <div className="flex flex-col items-center flex-1">
          <div className="text-3xl mb-1">🥈</div>
          <div
            className="w-full h-20 rounded-t-xl flex flex-col items-center justify-center gap-1"
            style={{ backgroundColor: '#F3F4F6', border: '2px solid #9CA3AF' }}
          >
            <span className="text-2xl font-black text-gray-500">2</span>
            <span className="text-xs text-gray-400 font-medium">Peringkat 2</span>
          </div>
        </div>

        {/* 1st — paling tinggi */}
        <div className="flex flex-col items-center flex-1">
          <div className="text-4xl mb-1">🥇</div>
          <div
            className="w-full h-32 rounded-t-xl flex flex-col items-center justify-center gap-1 shadow-lg"
            style={{ backgroundColor: '#E0F7FA', border: '3px solid #00BCD4' }}
          >
            <span className="text-3xl font-black" style={{ color: '#0D47A1' }}>1</span>
            <span className="text-xs font-bold" style={{ color: '#0D47A1' }}>Peringkat 1</span>
          </div>
        </div>

        {/* 3rd */}
        <div className="flex flex-col items-center flex-1">
          <div className="text-3xl mb-1">🥉</div>
          <div
            className="w-full h-16 rounded-t-xl flex flex-col items-center justify-center gap-1"
            style={{ backgroundColor: '#FEF3C7', border: '2px solid #D97706' }}
          >
            <span className="text-2xl font-black text-amber-700">3</span>
            <span className="text-xs text-amber-600 font-medium">Peringkat 3</span>
          </div>
        </div>
      </div>

      <Card>
        <LeaderboardClient />
      </Card>
    </div>
  );
}
