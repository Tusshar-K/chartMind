import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PALETTE, CHART_HEIGHT } from '../components/chartConstants';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';

export default function AreaChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const safeXAxis = xAxis || (data && data[0] && Object.keys(data[0])[0]);
  const safeYAxis = yAxis?.length ? yAxis : (data && data[0] && [Object.keys(data[0])[1]]) || [];
  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <AreaChart data={data} isAnimationActive>
          <defs>
            {safeYAxis.map((key, i) => (
              <linearGradient key={key} id={`colorArea-${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={PALETTE[i % PALETTE.length]} stopOpacity={0.8} />
                <stop offset="95%" stopColor={PALETTE[i % PALETTE.length]} stopOpacity={0.1} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
          <XAxis dataKey={safeXAxis} tick={{ fill: '#94a3b8', fontSize: 11 }} angle={-30} textAnchor="end" />
          <YAxis tick={{ fill: '#94a3b8' }} />
          <Tooltip content={<ChartTooltip xAxis={safeXAxis} yAxis={safeYAxis} />} />
          <Legend wrapperStyle={{ color: '#94a3b8', paddingTop: 8 }} />
          {safeYAxis.map((key, i) => (
            <Area key={key} type="monotone" dataKey={key} stroke={PALETTE[i % PALETTE.length]} fill={`url(#colorArea-${i})`} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}