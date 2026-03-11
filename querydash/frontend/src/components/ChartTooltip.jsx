import React from 'react';
import { TOOLTIP_STYLE } from './chartConstants';

export default function ChartTooltip({ active, payload, xAxis, yAxis }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ ...TOOLTIP_STYLE, padding: '8px 12px' }}>
      <div style={{ color: '#e2e8f0', fontWeight: 'bold', marginBottom: 4 }}>{d[xAxis]}</div>
      {(yAxis || []).map((key) => (
        <div key={key} style={{ color: '#94a3b8' }}>
          {key}: <span style={{ color: '#e2e8f0' }}>{typeof d[key] === 'number' ? d[key].toLocaleString() : d[key]}</span>
        </div>
      ))}
    </div>
  );
}
