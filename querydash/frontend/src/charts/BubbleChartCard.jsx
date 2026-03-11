import React, { useMemo } from 'react';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';
import { CHART_HEIGHT, PALETTE, TOOLTIP_STYLE } from '../components/chartConstants';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const MAX_BUBBLE_POINTS = 500;

export default function BubbleChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const safeXAxis = xAxis || (data?.[0] && Object.keys(data[0])[0]);
  const safeYAxis = yAxis?.length ? yAxis : (data?.[0] && [Object.keys(data[0])[1]]) || [];
  const sizeKey = yAxis?.[1] || (data?.[0] && Object.keys(data[0])[2]) || safeYAxis[0];

  // Downsample large datasets
  const plotData = useMemo(() => {
    if (!data) return [];
    if (data.length <= MAX_BUBBLE_POINTS) return data;
    const step = Math.ceil(data.length / MAX_BUBBLE_POINTS);
    return data.filter((_, i) => i % step === 0);
  }, [data]);

  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <ScatterChart margin={{ bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
          <XAxis dataKey={safeXAxis} type="number" name={safeXAxis} tick={{ fill: '#94a3b8', fontSize: 11 }} label={{ value: safeXAxis, position: 'insideBottom', offset: -5, fill: '#94a3b8' }} />
          <YAxis dataKey={safeYAxis[0]} type="number" name={safeYAxis[0]} tick={{ fill: '#94a3b8' }} label={{ value: safeYAxis[0], angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
          <ZAxis dataKey={sizeKey} range={[40, 400]} name={sizeKey} />
          <Tooltip content={<ChartTooltip xAxis={safeXAxis} yAxis={safeYAxis} />} wrapperStyle={TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ color: '#94a3b8', paddingTop: 8 }} />
          <Scatter name={`${safeXAxis} vs ${safeYAxis[0]}`} data={plotData} fill={PALETTE[0]} isAnimationActive={false} />
        </ScatterChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}
