import React from 'react';
import { Treemap, Tooltip, ResponsiveContainer } from 'recharts';
import { PALETTE, CHART_HEIGHT } from '../components/chartConstants';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';

export default function TreemapChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const safeXAxis = xAxis || (data && data[0] && Object.keys(data[0]).find(k => !yAxis.includes(k))) || '';
  const safeYAxis = yAxis?.length ? yAxis : (data && data[0] && [Object.keys(data[0])[1]]) || [];
  const treemapData = (data || []).map((d, i) => ({
    ...d,
    treeName: String(d[safeXAxis] ?? ''),
    size: Number(d[safeYAxis[0]]) || 0,
    fill: PALETTE[i % PALETTE.length]
  }));
  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <Treemap
          data={treemapData}
          dataKey="size"
          nameKey="treeName"
          stroke="#13131a"
          isAnimationActive
          content={({ x, y, width, height, index }) => {
            const item = treemapData[index] || {};
            return width > 40 && height > 20 ? (
              <g>
                <rect x={x} y={y} width={width} height={height} rx={4} style={{ fill: item.fill || PALETTE[0], stroke: '#13131a', strokeWidth: 2 }} />
                <text x={x + width / 2} y={y + height / 2 - 6} textAnchor="middle" fill="#fff" fontSize={11} fontWeight="bold">{item.treeName}</text>
                <text x={x + width / 2} y={y + height / 2 + 10} textAnchor="middle" fill="#94a3b8" fontSize={10}>{item.size.toLocaleString()}</text>
              </g>
            ) : (
              <rect x={x} y={y} width={width} height={height} rx={4} style={{ fill: item.fill || PALETTE[0], stroke: '#13131a', strokeWidth: 2 }} />
            );
          }}
        >
          <Tooltip content={<ChartTooltip xAxis={safeXAxis} yAxis={safeYAxis} />} />
        </Treemap>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}