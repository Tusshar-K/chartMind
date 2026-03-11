import React, { useMemo } from 'react';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';
import { CHART_HEIGHT, PALETTE, TOOLTIP_STYLE } from '../components/chartConstants';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function HeatmapChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const keys = data?.[0] ? Object.keys(data[0]) : [];
  const safeXAxis = xAxis || keys[0];
  // For heatmap: xAxis = row category, yKey = column category, valueKey = the numeric measure
  const yKey = keys.length > 1 ? keys[1] : keys[0];
  const valueKey = yAxis?.[0] || (keys.length > 2 ? keys[2] : keys[1]) || 'value';

  const { minVal, maxVal } = useMemo(() => {
    if (!data?.length) return { minVal: 0, maxVal: 1 };
    const vals = data.map(d => Number(d[valueKey]) || 0);
    return { minVal: Math.min(...vals), maxVal: Math.max(...vals) };
  }, [data, valueKey]);

  const getColor = (value) => {
    const t = maxVal === minVal ? 0.5 : (value - minVal) / (maxVal - minVal);
    const r = Math.round(30 + t * 225);
    const g = Math.round(100 - t * 60);
    const b = Math.round(200 - t * 150);
    return `rgb(${r},${g},${b})`;
  };

  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <ScatterChart margin={{ bottom: 20, left: 10 }}>
          <XAxis dataKey={safeXAxis} type="category" allowDuplicatedCategory={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <YAxis dataKey={yKey} type="category" allowDuplicatedCategory={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <ZAxis dataKey={valueKey} range={[200, 200]} />
          <Tooltip content={<ChartTooltip xAxis={safeXAxis} yAxis={[yKey, valueKey]} />} wrapperStyle={TOOLTIP_STYLE} />
          <Scatter
            data={data}
            isAnimationActive={false}
            shape={({ cx, cy, payload }) => {
              if (cx == null || cy == null) return null;
              return (
                <rect
                  x={cx - 20}
                  y={cy - 12}
                  width={40}
                  height={24}
                  rx={4}
                  fill={getColor(Number(payload[valueKey]) || 0)}
                  stroke="none"
                />
              );
            }}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}
