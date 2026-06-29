'use client';

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

const COLORS: Record<string, string> = {
  'PENDING': '#F59E0B', 'CONFIRMED': '#3B82F6', 'PROCESSING': '#8B5CF6',
  'WAITING FOR CLIENT': '#F97316', 'COMPLETED': '#10B981', 'CANCELLED': '#EF4444', 'REFUNDED': '#64748B',
};

interface OrdersStatusChartProps {
  data: { name: string; value: number }[];
}

export function OrdersStatusChart({ data }: OrdersStatusChartProps) {
  if (!data.length || data.every((d) => d.value === 0)) {
    return <div className="h-48 flex items-center justify-center text-slate-600 text-sm">No order data yet</div>;
  }

  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="45%" outerRadius={80} dataKey="value" label={false}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name.toUpperCase()] ?? '#64748B'} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, fontSize: 12 }}
            labelStyle={{ color: '#94a3b8' }}
            itemStyle={{ color: '#e2e8f0' }}
          />
          <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 11, color: '#94a3b8', paddingTop: 8 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
