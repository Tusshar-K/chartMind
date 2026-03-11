import React from 'react';

const suggestions = [
	'Show total revenue by campaign type as a bar chart',
	'Monthly revenue trend over time as a line chart',
	'Revenue trend by channel over time as an area chart',
	'Share of total conversions by target audience as a pie chart',
	'Plot clicks vs impressions by campaign as a scatter chart',
	'Compare ROI, engagement score and conversions by campaign type as a radar chart',
	'Show impressions → clicks → leads → conversions funnel by channel',
	'Show revenue breakdown by campaign type and customer segment as a treemap',
	'Show ROI progress by target audience as a radial bar chart',
	'Show revenue as bars and ROI as a line by campaign type as a composed chart',
	'List top 10 campaigns with all details as a table',
	'Plot revenue vs conversions sized by impressions as a bubble chart',
	'Show distribution of engagement scores as a histogram',
	'Show average ROI by channel and target audience as a heatmap',
	'Show revenue changes month over month as a waterfall chart',
];

export default function SuggestedQueries({ dispatch }) {
	return (
		<div className="p-4 border-t border-border">
			<div className="font-sora text-md mb-2">Try asking...</div>
			<div className="flex flex-wrap gap-2">
				{suggestions.map((s, i) => (
					<button
						key={i}
						className="bg-border text-muted px-3 py-1 rounded-full text-xs hover:bg-accent hover:text-white transition"
						onClick={() => dispatch({ type: 'ADD_QUERY', query: { query: s, chartType: null } })}
					>
						{s}
					</button>
				))}
			</div>
		</div>
	);
}
