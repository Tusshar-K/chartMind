// Chart selection override logic for QueryDash
function overrideChartType(aiResponse) {
	const { chartType, rawData, xAxis, yAxis } = aiResponse;
	if (!rawData || !Array.isArray(rawData) || rawData.length === 0) return chartType;
	const columns = Object.keys(rawData[0] || {});
	// 1. If only 1 column, force table
	if (columns.length === 1) return 'table';
	// 2. If >10 rows and xAxis is time-like, suggest line — but only if AI didn't pick a reasonable alternative (bar, area, composed)
	if (rawData.length > 10 && xAxis && /date|month|year/i.test(xAxis) && !['bar', 'line', 'area', 'composed'].includes(chartType)) return 'line';
	// 3. If ≤5 categories and yAxis values look like percentages, force pie
	if (rawData.length <= 5 && yAxis && yAxis.length === 1) {
		const yKey = yAxis[0];
		const vals = rawData.map(r => r[yKey]);
		if (vals.every(v => typeof v === 'number' && v >= 0 && v <= 1) || vals.every(v => typeof v === 'number' && v >= 0 && v <= 100)) {
			return 'pie';
		}
	}
	// 4. Funnel: keep if AI selected it and data has ≤10 rows
	if (chartType === 'funnel' && rawData.length <= 10) return 'funnel';
	// 5. Radar: keep if ≤12 categories
	if (chartType === 'radar' && rawData.length <= 12) return 'radar';
	// 6. Treemap: keep if ≥3 rows
	if (chartType === 'treemap' && rawData.length >= 3) return 'treemap';
	// 7. RadialBar: keep if ≤10 rows
	if (chartType === 'radialBar' && rawData.length <= 10) return 'radialBar';
	// 8. Composed: keep if multiple yAxis
	if (chartType === 'composed' && yAxis && yAxis.length >= 2) return 'composed';
	// Otherwise trust AI
	return chartType;
}

module.exports = { overrideChartType };
