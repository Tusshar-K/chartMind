import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PALETTE, CHART_HEIGHT } from '../components/chartConstants';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';

export default function BarChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const safeXAxis = xAxis || (data && data[0] && Object.keys(data[0])[0]);
  const safeYAxis = yAxis?.length ? yAxis : (data && data[0] && [Object.keys(data[0])[1]]) || [];
  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={data} isAnimationActive>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
          <XAxis dataKey={safeXAxis} tick={{ fill: '#94a3b8', fontSize: 11 }} angle={-30} textAnchor="end" />
          <YAxis tick={{ fill: '#94a3b8' }} />
          <Tooltip content={<ChartTooltip xAxis={safeXAxis} yAxis={safeYAxis} />} />
          <Legend wrapperStyle={{ color: '#94a3b8', paddingTop: 8 }} />
          {safeYAxis.map((key, i) => (
            <Bar key={key} dataKey={key} fill={PALETTE[i % PALETTE.length]} radius={[4,4,0,0]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}