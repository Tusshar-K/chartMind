import React, { useRef, useState } from 'react';
import { saveAs } from 'file-saver';
import { toPng } from 'html-to-image';
import { TOOLTIP_STYLE } from './chartConstants';

function downloadCSV(data, filename) {
  const keys = Object.keys(data[0] || {});
  const csv = [keys.join(',')].concat(data.map(row => keys.map(k => JSON.stringify(row[k] ?? '')).join(','))).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  saveAs(blob, filename);
}

function downloadChartImage(chartRef, title) {
  if (!chartRef.current) return;
  toPng(chartRef.current, { backgroundColor: '#111111', pixelRatio: 2 })
    .then(dataUrl => {
      saveAs(dataUrl, `${(title || 'chart').replace(/\s+/g, '_')}.png`);
    })
    .catch(err => console.error('Failed to export chart image:', err));
}

export default function ChartWrapper({ chartType, title, description, data, sql, clarification, executionTime, onRemove, children }) {
  const [showSQL, setShowSQL] = useState(false);
  const chartRef = useRef(null);
  return (
    <div className="bg-surface rounded-[8px] p-5 border border-border animate-fade-in flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="min-w-0 flex-1">
          <div className="font-cormorant font-bold text-[21.5px] mb-0.5 truncate">{title}</div>
          <div className="text-[17px] text-muted italic truncate">{description}</div>
        </div>
        <div className="flex gap-1.5 items-center ml-3 shrink-0">
          <span className="bg-surface3 text-pearl-muted px-2.5 py-0.5 rounded-[4px] text-[15px] font-medium uppercase tracking-wide">{chartType}</span>
          <button className="w-9 h-9 rounded-[4px] text-muted hover:text-pearl hover:bg-surface2 flex items-center justify-center text-[17px] transition-theme" title="Copy SQL" onClick={() => navigator.clipboard.writeText(sql)}>📋</button>
          <button className="w-9 h-9 rounded-[4px] text-muted hover:text-pearl hover:bg-surface2 flex items-center justify-center text-[17px] transition-theme" title="Download CSV" onClick={() => downloadCSV(data, `${title || 'chart'}.csv`)}>📥</button>
          <button className="w-9 h-9 rounded-[4px] text-muted hover:text-pearl hover:bg-surface2 flex items-center justify-center text-[17px] transition-theme" title="Download as Image" onClick={() => downloadChartImage(chartRef, title)}>🖼️</button>
          <button className="w-9 h-9 rounded-[4px] text-red-400 hover:text-red-300 hover:bg-surface2 flex items-center justify-center text-[17px] font-bold transition-theme" title="Close" onClick={onRemove}>✕</button>
        </div>
      </div>
      {/* Chart Area */}
      <div ref={chartRef} className="flex-1 flex items-center justify-center" style={{ minHeight: 300 }}>
        {(!data || !data.length) ? (
          <div className="text-muted text-[18px]">No data returned</div>
        ) : children}
      </div>
      {/* Footer */}
      <div className="flex items-center justify-between mt-2 text-[16px] text-muted">
        <span>⏱️ {executionTime}ms · {data?.length || 0} rows</span>
        {clarification && <span className="bg-yellow-900/60 text-yellow-300 px-2 py-0.5 rounded text-[15px]">⚠️ {clarification}</span>}
        <button className="font-mono text-pearl cursor-pointer text-[16px] bg-surface2 border border-border rounded-[4px] px-2.5 py-1 hover:border-[rgba(255,255,255,0.22)] transition-theme" onClick={() => setShowSQL(v => !v)}>
          Show SQL
        </button>
      </div>
      {showSQL && (
        <pre className="font-mono text-[16px] bg-bg p-3 rounded-[6px] border border-border mt-2 whitespace-pre-wrap text-silver">{sql}</pre>
      )}
    </div>
  );
}
