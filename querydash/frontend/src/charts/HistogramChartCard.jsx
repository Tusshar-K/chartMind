import React from 'react';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';
import { CHART_HEIGHT, PALETTE, TOOLTIP_STYLE } from '../components/chartConstants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function HistogramChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const keys = data?.[0] ? Object.keys(data[0]) : [];
  const safeXAxis = xAxis || keys[0];
  const safeYAxis = yAxis?.[0] || keys[1] || 'value';

  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={data} barCategoryGap="1%">
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
          <XAxis dataKey={safeXAxis} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <YAxis tick={{ fill: '#94a3b8' }} />
          <Tooltip content={<ChartTooltip xAxis={safeXAxis} yAxis={[safeYAxis]} />} wrapperStyle={TOOLTIP_STYLE} />
          <Bar dataKey={safeYAxis} fill={PALETTE[0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}
