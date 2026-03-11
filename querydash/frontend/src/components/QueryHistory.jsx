import React from 'react';

const chartIcons = {
	bar: '📊', line: '📈', pie: '🥧', area: '⛰️',
	scatter: '🔵', table: '📋', radar: '🕸', funnel: '▽',
	treemap: '🗺', radialBar: '🎯', composed: '⊕', bubble: '🫧',
	histogram: '📊', heatmap: '🌡', waterfall: '📉',
};

function timeAgo(ts) {
	if (!ts) return '';
	const diff = Math.floor((Date.now() - ts) / 1000);
	if (diff < 60) return 'just now';
	if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
	if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
	return `${Math.floor(diff / 86400)}d ago`;
}

export default function QueryHistory({ queries, dispatch }) {
	return (
		<div className="flex flex-col flex-1 min-h-0">
			{/* Header */}
			<div className="flex justify-between items-center px-4 pt-3 pb-2">
				<span className="text-[10.5px] uppercase tracking-[2.5px] font-medium" style={{ color: '#4a4744' }}>Query History</span>
				<button
					className="text-[16px] transition-colors bg-transparent border-0 cursor-pointer"
					style={{ color: '#4a4744' }}
					onMouseEnter={e => { e.currentTarget.style.color = '#f7f5f2'; }}
					onMouseLeave={e => { e.currentTarget.style.color = '#4a4744'; }}
					onClick={() => dispatch({ type: 'CLEAR_HISTORY' })}
				>
					✕ Clear
				</button>
			</div>
			{/* List */}
			<div className="flex-1 overflow-y-auto px-3 pb-3">
				{queries.length === 0 && (
					<div className="text-[17px] px-2 py-4 text-center italic" style={{ color: '#4a4744', fontWeight: 300 }}>No queries yet</div>
				)}
				{queries.map((q, i) => (
					<div
						key={i}
						className="flex items-start gap-2 px-2.5 py-2 rounded-lg transition-theme cursor-pointer group"
						style={{ ':hover': {} }}
						onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
						onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
						onClick={() => {
							if (q.dashboard) {
								dispatch({ type: 'RESTORE_DASHBOARD', dashboard: q.dashboard });
							}
						}}
					>
						<div className="w-[30px] h-[30px] rounded-[4px] flex items-center justify-center shrink-0 text-[16px]"
							style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}>
							{chartIcons[q.chartType] || '💬'}
						</div>
						<div className="min-w-0">
							<div className="text-[17px] text-text truncate leading-snug" style={{ fontWeight: 400 }}>{q.query}</div>
							<div className="text-[11.5px] leading-snug" style={{ color: '#4a4744', fontWeight: 300 }}>
								{q.chartType ? `${q.chartType} chart` : 'Query'}{q._ts ? ` · ${timeAgo(q._ts)}` : ''}
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
