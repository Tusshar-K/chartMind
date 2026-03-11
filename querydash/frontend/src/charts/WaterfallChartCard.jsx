import React, { useMemo } from 'react';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';
import { CHART_HEIGHT, PALETTE, TOOLTIP_STYLE } from '../components/chartConstants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function WaterfallChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const safeXAxis = xAxis || (data?.[0] && Object.keys(data[0])[0]);
  const dataKey = yAxis?.[0] || (data?.[0] && Object.keys(data[0])[1]) || 'value';

  const waterfallData = useMemo(() => {
    if (!data?.length) return [];
    let cumulative = 0;
    return data.map((entry) => {
      const val = Number(entry[dataKey]) || 0;
      const base = val >= 0 ? cumulative : cumulative + val;
      cumulative += val;
      return { ...entry, _base: base, _value: Math.abs(val), _raw: val };
    });
  }, [data, dataKey]);

  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={waterfallData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
          <XAxis dataKey={safeXAxis} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <YAxis tick={{ fill: '#94a3b8' }} />
          <Bar dataKey="_base" stackId="waterfall" fill="transparent" isAnimationActive={false} />
          <Bar dataKey="_value" stackId="waterfall" isAnimationActive={true}>
            {waterfallData.map((entry, idx) => (
              <Cell key={idx} fill={entry._raw >= 0 ? PALETTE[0] : PALETTE[1] || '#ef4444'} />
            ))}
          </Bar>
          <Tooltip content={<ChartTooltip xAxis={safeXAxis} yAxis={[dataKey]} />} wrapperStyle={TOOLTIP_STYLE} />
        </BarChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}
