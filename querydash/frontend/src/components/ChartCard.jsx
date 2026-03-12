import React from 'react';
import {
	BarChartCard, LineChartCard, AreaChartCard, PieChartCard,
	ScatterChartCard, RadarChartCard, FunnelChartCard, TreemapChartCard,
	RadialBarChartCard, ComposedChartCard, TableChartCard,
	BubbleChartCard, HistogramChartCard, HeatmapChartCard, WaterfallChartCard
} from '../charts';

const chartMap = {
	bar: BarChartCard,
	line: LineChartCard,
	area: AreaChartCard,
	pie: PieChartCard,
	scatter: ScatterChartCard,
	radar: RadarChartCard,
	funnel: FunnelChartCard,
	treemap: TreemapChartCard,
	radialBar: RadialBarChartCard,
	composed: ComposedChartCard,
	table: TableChartCard,
	bubble: BubbleChartCard,
	histogram: HistogramChartCard,
	heatmap: HeatmapChartCard,
	waterfall: WaterfallChartCard,
};

class ChartErrorBoundary extends React.Component {
	constructor(props) {
		super(props);
		this.state = { hasError: false, error: null };
	}
	static getDerivedStateFromError(error) {
		return { hasError: true, error };
	}
	render() {
		if (this.state.hasError) {
			return (
				<div className="bg-surface rounded-[8px] p-5 border border-red-500/40 animate-fade-in">
					<div className="font-cormorant font-bold text-[20px] text-red-400 mb-1">Chart Render Error</div>
					<div className="text-muted text-[17px] mb-2">{this.state.error?.message || 'Something went wrong rendering this chart.'}</div>
					<div className="text-yellow-400 text-[16px]">Suggestion: Try rephrasing your query or using a different chart type.</div>
				</div>
			);
		}
		return this.props.children;
	}
}

export default function ChartCard(props) {
	if (props.error) {
		const isBlocked = props.blocked;
		return (
			<div className={`bg-surface rounded-[8px] p-5 border animate-fade-in ${isBlocked ? 'border-amber-500/50' : 'border-red-500/40'}`}>
				{isBlocked && (
					<div className="flex items-center gap-2 mb-2">
						<span className="text-[20px]">🚫</span>
						<span className="text-[11px] uppercase tracking-[2px] font-medium" style={{ color: '#d4a054' }}>Off-topic Query</span>
					</div>
				)}
				<div className={`font-cormorant font-bold text-[20px] mb-1 ${isBlocked ? 'text-amber-400' : 'text-red-400'}`}>
					{isBlocked ? 'Query Not Related to Active Dataset' : 'Error'}
				</div>
				<div className="text-muted text-[17px] mb-2">{isBlocked ? 'Your question doesn\'t appear to be related to the data in the current table. ChartMind can only answer questions about your active dataset.' : props.error}</div>
				{props.suggestion && <div className={`text-[16px] ${isBlocked ? 'text-amber-300/80' : 'text-yellow-400'}`}>💡 {props.suggestion}</div>}
			</div>
		);
	}
	const Component = chartMap[props.chartType] || TableChartCard;
	return (
		<ChartErrorBoundary>
			<Component {...props} />
		</ChartErrorBoundary>
	);
}
