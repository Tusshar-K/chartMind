import React from 'react';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';
import { CHART_HEIGHT, PALETTE, TOOLTIP_STYLE } from '../components/chartConstants';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ComposedChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const safeXAxis = xAxis || (data?.[0] && Object.keys(data[0])[0]);
  const safeYAxis = yAxis?.length ? yAxis : (data?.[0] && [Object.keys(data[0])[1]]) || [];

  // First yAxis key renders as Bar, rest render as Lines
  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
          <XAxis dataKey={safeXAxis} tick={{ fill: '#94a3b8', fontSize: 11 }} angle={-30} textAnchor="end" />
          <YAxis yAxisId="left" tick={{ fill: '#94a3b8' }} />
          {safeYAxis.length > 1 && <YAxis yAxisId="right" orientation="right" tick={{ fill: '#94a3b8' }} />}
          <Tooltip content={<ChartTooltip xAxis={safeXAxis} yAxis={safeYAxis} />} wrapperStyle={TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ color: '#94a3b8', paddingTop: 8 }} />
          {safeYAxis[0] && <Bar dataKey={safeYAxis[0]} fill={PALETTE[0]} yAxisId="left" radius={[4,4,0,0]} />}
          {safeYAxis.slice(1).map((key, i) => (
            <Line key={key} dataKey={key} stroke={PALETTE[i + 1]} yAxisId={safeYAxis.length > 1 ? 'right' : 'left'} strokeWidth={2} dot={false} />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}
