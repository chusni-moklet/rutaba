'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend
} from 'recharts';

interface WeeklyData {
  week: string;
  ziyadah: number;
  murajaah: number;
}

interface ProgressChartProps {
  data: WeeklyData[];
}

export function WeeklySetoranChart({ data }: ProgressChartProps) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="week" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="ziyadah" name="Ziyadah" fill="#00BCD4" radius={[4, 4, 0, 0]} />
        <Bar dataKey="murajaah" name="Murajaah" fill="#0D47A1" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

interface JuzProgressProps {
  completed: number;
  total?: number;
}

export function JuzProgressBar({ completed, total = 30 }: JuzProgressProps) {
  const percentage = Math.min((completed / total) * 100, 100);

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">Progress Hafalan</span>
        <span className="font-semibold text-[#0D47A1]">{completed}/{total} Juz</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-3">
        <div
          className="h-3 rounded-full transition-all duration-500"
          style={{ width: `${percentage}%`, backgroundColor: '#00BCD4' }}
        />
      </div>
      <p className="text-xs text-gray-500 text-right">{percentage.toFixed(1)}%</p>
    </div>
  );
}

interface LineData {
  date: string;
  nilai: number;
}

export function NilaiTrendChart({ data }: { data: LineData[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="nilai"
          name="Nilai Rata-rata"
          stroke="#00BCD4"
          strokeWidth={2}
          dot={{ fill: '#0D47A1', r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
