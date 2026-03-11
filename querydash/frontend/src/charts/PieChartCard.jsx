import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PALETTE, CHART_HEIGHT } from '../components/chartConstants';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';

export default function PieChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const safeXAxis = xAxis || (data && data[0] && Object.keys(data[0]).find(k => !yAxis.includes(k))) || '';
  const safeYAxis = yAxis?.length ? yAxis : (data && data[0] && [Object.keys(data[0])[1]]) || [];
  const pieData = (data || []).map((d, i) => ({
    ...d,
    pieName: String(d[safeXAxis] ?? ''),
    fill: PALETTE[i % PALETTE.length]
  }));
  const total = pieData.reduce((sum, d) => sum + (Number(d[safeYAxis[0]]) || 0), 0);
  const renderLabel = ({ cx, cy, midAngle, outerRadius, index }) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 25;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const d = pieData[index];
    const val = Number(d[safeYAxis[0]]) || 0;
    const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0';
    return (
      <text x={x} y={y} fill="#e2e8f0" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11}>
        {`${d.pieName} (${pct}%)`}
      </text>
    );
  };
  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <PieChart>
          <Pie
            data={pieData}
            dataKey={safeYAxis[0]}
            nameKey="pieName"
            cx="50%" cy="45%" outerRadius={90}
            label={renderLabel}
          >
            {pieData.map((entry, i) => (
              <Cell key={i} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip xAxis={safeXAxis} yAxis={safeYAxis} />} />
          <Legend wrapperStyle={{ color: '#94a3b8', paddingTop: 8 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}