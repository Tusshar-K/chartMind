import React from 'react';
import ChartWrapper from '../components/ChartWrapper';
import { CHART_HEIGHT } from '../components/chartConstants';

export default function TableChartCard(props) {
  const { data, xAxis, yAxis, ...wrapperProps } = props;
  const columns = data?.length > 0 ? Object.keys(data[0]) : [];
  return (
    <ChartWrapper {...wrapperProps} data={data}>
      <div style={{ overflowX: 'auto', maxHeight: CHART_HEIGHT, overflowY: 'auto' }}>
        <table className="min-w-full border border-border">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col} className="px-3 py-2 border-b border-border bg-bg text-xs text-muted font-mono sticky top-0">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={idx} className="hover:bg-border/30 transition-colors">
                {columns.map(col => (
                  <td key={col} className="px-3 py-1.5 border-b border-border text-xs text-muted">{row[col]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ChartWrapper>
  );
}
