import React from 'react';
import ChartWrapper from '../components/ChartWrapper';
import ChartTooltip from '../components/ChartTooltip';
import { CHART_HEIGHT, PALETTE, TOOLTIP_STYLE } from '../components/chartConstants';
import { RadialBarChart, RadialBar, Legend, Tooltip, ResponsiveContainer, PolarAngleAxis } from 'recharts';

const RadialBarChartCard = (props) => {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const nameKey = xAxis || (data?.[0] && Object.keys(data[0])[0]);
  const dataKey = yAxis?.[0] || (data?.[0] && Object.keys(data[0])[1]) || 'value';

  // Add fill colors to each entry for distinct bars
  const coloredData = (data || []).map((entry, i) => ({
    ...entry,
    fill: PALETTE[i % PALETTE.length],
  }));

  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <RadialBarChart
          data={coloredData}
          innerRadius="20%"
          outerRadius="90%"
          barSize={18}
          startAngle={180}
          endAngle={0}
        >
          <PolarAngleAxis type="number" domain={[0, 'auto']} angleAxisId={0} tick={false} />
          <RadialBar
            background
            dataKey={dataKey}
            angleAxisId={0}
            label={{ position: 'insideStart', fill: '#fff', fontSize: 11 }}
          />
          <Legend
            iconSize={10}
            layout="vertical"
            verticalAlign="middle"
            align="right"
            wrapperStyle={{ color: '#94a3b8', fontSize: 12 }}
            payload={coloredData.map((entry, i) => ({
              value: entry[nameKey] || `Item ${i + 1}`,
              type: 'circle',
              color: entry.fill,
            }))}
          />
          <Tooltip content={<ChartTooltip />} wrapperStyle={TOOLTIP_STYLE} />
        </RadialBarChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
};

export default RadialBarChartCard;
