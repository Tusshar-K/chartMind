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
		return (
			<div className="bg-surface rounded-[8px] p-5 border border-red-500/40 animate-fade-in">
				<div className="font-cormorant font-bold text-[20px] text-red-400 mb-1">Error</div>
				<div className="text-muted text-[17px] mb-2">{props.error}</div>
				{props.suggestion && <div className="text-yellow-400 text-[16px]">Suggestion: {props.suggestion}</div>}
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
