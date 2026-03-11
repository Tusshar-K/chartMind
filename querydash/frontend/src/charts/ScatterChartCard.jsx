import React, { useMemo } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PALETTE, CHART_HEIGHT } from '../components/chartConstants';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';

const MAX_SCATTER_POINTS = 500;

export default function ScatterChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const safeXAxis = xAxis || (data && data[0] && Object.keys(data[0])[0]);
  const safeYAxis = yAxis?.length ? yAxis : (data && data[0] && [Object.keys(data[0])[1]]) || [];

  // Downsample if too many points
  const plotData = useMemo(() => {
    if (!data) return [];
    if (data.length <= MAX_SCATTER_POINTS) return data;
    const step = Math.ceil(data.length / MAX_SCATTER_POINTS);
    return data.filter((_, i) => i % step === 0);
  }, [data]);

  // Detect if axes are numeric
  const xIsNumeric = plotData.length > 0 && typeof plotData[0][safeXAxis] === 'number';
  const yIsNumeric = plotData.length > 0 && typeof plotData[0][safeYAxis[0]] === 'number';

  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <ScatterChart margin={{ bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
          <XAxis
            dataKey={safeXAxis}
            type={xIsNumeric ? 'number' : 'category'}
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            label={{ value: safeXAxis, position: 'insideBottom', offset: -5, fill: '#94a3b8' }}
            name={safeXAxis}
          />
          <YAxis
            dataKey={safeYAxis[0]}
            type={yIsNumeric ? 'number' : 'category'}
            tick={{ fill: '#94a3b8' }}
            label={{ value: safeYAxis[0], angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
            name={safeYAxis[0]}
          />
          <ZAxis range={[30, 30]} />
          <Tooltip content={<ChartTooltip xAxis={safeXAxis} yAxis={safeYAxis} />} />
          <Legend wrapperStyle={{ color: '#94a3b8', paddingTop: 8 }} />
          <Scatter name={`${safeXAxis} vs ${safeYAxis[0]}`} data={plotData} fill={PALETTE[0]} isAnimationActive={false} />
        </ScatterChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}