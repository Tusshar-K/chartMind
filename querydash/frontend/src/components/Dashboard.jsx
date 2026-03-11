import React from 'react';
import ChartCard from './ChartCard.jsx';

const suggestions = [
	{ emoji: '📊', text: 'Show revenue by campaign type as a bar chart' },
	{ emoji: '📈', text: 'Monthly impressions trend as a line chart' },
	{ emoji: '🥧', text: 'Distribution by customer segment as a pie chart' },
	{ emoji: '🔝', text: 'Top 10 campaigns by ROI as a table' },
	{ emoji: '🌊', text: 'Monthly revenue trend as an area chart' },
];

export default function Dashboard({ dashboards, autoDashboards = [], autoVizLoaded, onRemove, dispatch }) {
	// User has their own charts — show those
	if (dashboards.length > 0) {
		return (
			<div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
				{dashboards.map((d, i) => (
					<ChartCard key={d.id || i} {...d} plotHeight={650} plotWidth={900} onRemove={() => onRemove(i)} />
				))}
			</div>
		);
	}

	// No user charts — show auto-visualizations or loading
	return (
		<div className="flex flex-col items-center justify-start min-h-full gap-6 px-6 py-8 overflow-y-auto">
			{/* Hero block */}
			<div className="max-w-[480px] text-center hero-section">
				<div
					className="w-[76px] h-[76px] mx-auto mb-4 rounded-[14px] flex items-center justify-center text-4xl"
					style={{
						background: 'transparent',
						border: '1px solid rgba(255,255,255,0.14)',
						color: '#c8c4be',
						animation: 'breathe 4s ease-in-out infinite',
					}}
				>
					✦
				</div>
				<h2 className="font-cormorant font-medium text-[31.5px] leading-tight mb-3" style={{ letterSpacing: '-0.5px' }}>
					What do you want to explore?
				</h2>
				<p className="text-[14.5px] leading-[1.7]" style={{ color: '#9a9590', fontWeight: 300 }}>
					Ask a question about your data in plain English. ChartMind will generate the perfect visualization instantly.
				</p>
				<div style={{ width: 40, height: 1, background: 'linear-gradient(90deg, transparent, #4a4744, transparent)', margin: '16px auto 0' }} />
			</div>

			{/* Suggestion chips */}
			{dispatch && (
				<div className="flex flex-wrap justify-center gap-2 max-w-[680px] chips-row">
					{suggestions.map((s, i) => (
						<button
							key={i}
							className="rounded-[3px] border px-4 py-2 text-[13px] transition-theme cursor-pointer"
							style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.09)', color: '#9a9590', fontWeight: 300 }}
							onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.28)'; e.currentTarget.style.color = '#f7f5f2'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
							onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)'; e.currentTarget.style.color = '#9a9590'; e.currentTarget.style.background = 'transparent'; }}
							onClick={() => dispatch({ type: 'ADD_QUERY', query: { query: s.text, chartType: null } })}
						>
							<span className="mr-1" style={{ filter: 'grayscale(0.6)' }}>{s.emoji}</span>
							{s.text}
						</button>
					))}
				</div>
			)}

			{/* Auto-generated data overview charts */}
			{!autoVizLoaded ? (
				<div className="w-full max-w-[900px]">
					<div className="text-[10.5px] uppercase tracking-[2.5px] text-center mb-5" style={{ color: '#4a4744' }}>
						Analyzing your data...
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
						{[1, 2, 3, 4].map(i => (
							<div key={i} className="rounded-[10px] border h-[260px] animate-pulse"
								style={{ background: '#111111', borderColor: 'rgba(255,255,255,0.07)' }}>
								<div className="h-3 w-40 rounded mt-5 ml-5" style={{ background: '#1c1c1c' }} />
								<div className="h-2 w-64 rounded mt-2 ml-5" style={{ background: '#161616' }} />
							</div>
						))}
					</div>
				</div>
			) : autoDashboards.length > 0 ? (
				<div className="w-full max-w-[1200px]">
					<div className="text-[10.5px] uppercase tracking-[2.5px] text-center mb-5" style={{ color: '#4a4744' }}>
						Data Overview
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-6">
						{autoDashboards.map((d, i) => (
							<ChartCard key={d.id || `auto-${i}`} {...d} plotHeight={500} plotWidth={800} />
						))}
					</div>
				</div>
			) : null}
		</div>
	);
}

