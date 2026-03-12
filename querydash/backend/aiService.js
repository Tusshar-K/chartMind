

// Groq API integration for QueryDash
const dotenv = require('dotenv');
dotenv.config();
const { db, getTablesAndColumns } = require('./db');
const fetch = require('node-fetch');

const RELEVANCE_PROMPT = `You are a strict query relevance filter for a Business Intelligence dashboard. Your ONLY job is to determine if a user's query is related to the data in the available database tables.

Available tables and their columns:
{{TABLE_INFO}}

Rules:
1. ONLY queries that ask about data analysis, visualization, filtering, aggregation, trends, comparisons, or exploration of the columns/data in the above tables are RELEVANT.
2. General knowledge questions (e.g. "who is the prime minister", "what is the capital of France") are NOT relevant.
3. Questions about topics, entities, or domains not represented in the table columns are NOT relevant.
4. Even if a query mentions a word that appears as a column name, if the intent is clearly not about analyzing the table data, it is NOT relevant.
5. Queries like "hello", "thanks", greetings, or casual chat are NOT relevant.

Respond with ONLY a valid JSON object (no markdown, no extra text):
{"relevant": true} or {"relevant": false, "reason": "brief explanation of why the query is unrelated to the available data"}`;

const SYSTEM_PROMPT_BASE = `You are a Business Intelligence assistant. You help users query a SQLite database and visualize results.\nAvailable tables and their columns:\n\nnykaa_marketing: id, Campaign_ID, Campaign_Type, Target_Audience, Duration, Channel_Used, Impressions, Clicks, Leads, Conversions, Revenue, Acquisition_Cost, ROI, Language, Engagement_Score, Customer_Segment, Date\n\nYou MUST respond with a valid JSON object (no markdown, no extra text) in this exact format:\n{\n"sql": "SELECT ... FROM ... WHERE ...",\n"chartType": "bar|line|pie|area|scatter|table|radar|funnel|treemap|radialBar|composed|bubble|histogram|heatmap|waterfall",\n"xAxis": "column_name",\n"yAxis": ["column_name"] or ["col1", "col2"],\n"title": "Human readable chart title",\n"description": "One sentence insight about what this chart shows",\n"color": "blue|green|red|purple|orange|teal",\n"aggregation": "sum|avg|count|none",\n"clarification": null or "string if query was ambiguous"\n}\nChart selection rules:\nTrends over time → line or area\nComparisons across categories → bar\nPart-of-whole / percentages → pie\nDistribution / correlation → scatter\nMulti-metric comparison on same axes (e.g. performance profiles) → radar\nStage-based flow (e.g. impressions→clicks→leads→conversions) → funnel\nHierarchical proportions / size comparison → treemap\nProgress / gauge-style comparison → radialBar\nTwo different metric types on same chart (e.g. bar + line overlay) → composed (first yAxis = bar, rest = lines)\nRaw data / more than 6 columns → table\nBubble: when query has 3 numeric dimensions (e.g. "plot revenue vs profit sized by units")\nHistogram: when query asks about distribution (e.g. "distribution of salaries", "spread of scores")\nHeatmap: when query involves a matrix/grid comparison (e.g. "traffic by page and month")\nWaterfall: when query involves incremental changes or breakdowns (e.g. "revenue bridge", "profit waterfall")\nAlways GROUP BY when aggregating\nLimit results to 20 rows max unless asked otherwise\nIf query is unclear, still attempt best SQL but set clarification message\n\nCRITICAL — Date column format:\nThe Date column stores dates as DD-MM-YYYY (e.g. '29-04-2025'). SQLite strftime will NOT work on this format.\nTo extract parts use SUBSTR:\n- Year: SUBSTR(Date, 7, 4)\n- Month number: SUBSTR(Date, 4, 2)\n- Day: SUBSTR(Date, 1, 2)\n- For monthly grouping: SUBSTR(Date, 7, 4) || '-' || SUBSTR(Date, 4, 2) AS Month\n- For sorting by date: ORDER BY SUBSTR(Date, 7, 4), SUBSTR(Date, 4, 2)\n- For year filtering: SUBSTR(Date, 7, 4) = '2025'\nNEVER use strftime() on the Date column. Always use SUBSTR.`;
// Valid chart types for JSON response
const chartTypes = [
	'bar', 'line', 'pie', 'area', 'scatter', 'table', 'radar', 'funnel', 'treemap',
	'radialBar', 'composed', 'bubble', 'histogram', 'heatmap', 'waterfall'
];

function buildSystemPrompt(tables) {
	if (!tables || tables.length === 0) return SYSTEM_PROMPT_BASE;
	let tableStr = tables.map(t => `${t.name}: ${t.columns.join(', ')}`).join('\n');
	return SYSTEM_PROMPT_BASE.replace(
		/Available tables and their columns:\n\n[\s\S]*?\n\nYou MUST/,
		`Available tables and their columns:\n\n${tableStr}\n\nYou MUST`
	);
}

async function checkQueryRelevance(userQuery, availableTables) {
	const tableInfo = availableTables.map(t => `${t.name}: ${t.columns.join(', ')}`).join('\n');
	const prompt = RELEVANCE_PROMPT.replace('{{TABLE_INFO}}', tableInfo);
	const endpoint = process.env.GROQ_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
	const apiKey = process.env.GROQ_API_KEY;

	try {
		const response = await fetch(endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${apiKey}`
			},
			body: JSON.stringify({
				model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
				messages: [
					{ role: 'system', content: prompt },
					{ role: 'user', content: userQuery }
				],
				temperature: 0
			})
		});
		const data = await response.json();
		const text = data.choices?.[0]?.message?.content || '';
		const json = tryParseJSON(text);
		if (json && typeof json.relevant === 'boolean') return json;
		return { relevant: true }; // if parsing fails, allow through
	} catch (e) {
		console.error('Relevance check error:', e.message);
		return { relevant: true }; // on error, allow through
	}
}

async function processQuery(userQuery, conversationHistory, availableTables, activeTable) {
	// --- STRICT RELEVANCE FILTER ---
	const relevance = await checkQueryRelevance(userQuery, availableTables);
	if (!relevance.relevant) {
		return {
			error: 'This query is not related to the active dataset.',
			suggestion: relevance.reason || 'Please ask questions related to the data in your uploaded table or database.',
			blocked: true
		};
	}

	let systemPrompt = buildSystemPrompt(availableTables);
	if (activeTable) {
		systemPrompt += `\n\nIMPORTANT: The user is currently working with the table "${activeTable}". Unless the user explicitly mentions a different table, ALWAYS query from "${activeTable}".`;
	}
	const endpoint = process.env.GROQ_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
	const apiKey = process.env.GROQ_API_KEY;

	// Build messages array with system prompt + conversation history + user query
	const messages = [
		{ role: 'system', content: systemPrompt },
		...conversationHistory.slice(-6).map(m => ({ role: 'user', content: m.content || m.query || '' })),
		{ role: 'user', content: userQuery }
	];

	let response, json;
	try {
		response = await fetch(endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${apiKey}`
			},
			body: JSON.stringify({
				model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
				messages,
				temperature: 0
			})
		});
		const data = await response.json();
		if (data.error) {
			console.error('Groq API error:', data.error);
			return { error: 'Groq API error: ' + (data.error.message || JSON.stringify(data.error)), suggestion: 'Check your API key and try again.' };
		}
		const text = data.choices?.[0]?.message?.content || '';
		console.log('Groq raw response:', text);
		json = tryParseJSON(text);
		if (!json) throw new Error('AI returned invalid JSON');
	} catch (e) {
		console.error('Groq processQuery error:', e.message);
		return { error: 'AI response was not valid JSON. Please rephrase your query.', suggestion: 'Try asking in a different way.' };
	}
	return json;
}

function tryParseJSON(text) {
	try {
		text = text.trim();
		if (text.startsWith('```json')) text = text.replace(/^```json/, '').replace(/```$/, '').trim();
		return JSON.parse(text);
	} catch {
		return null;
	}
}

function isSelectOnly(sql) {
	return /^\s*select\b[\s\S]*$/i.test(sql) && !/(insert|update|delete|drop|alter|create|replace|truncate)\b/i.test(sql);
}

function executeAndReturn(aiResponse, db) {
	const { sql, xAxis, yAxis } = aiResponse;
	if (!sql || !isSelectOnly(sql)) {
		return { error: 'Only SELECT statements are allowed.', suggestion: 'Try rephrasing your query.' };
	}
	let data, columns;
	try {
		data = db.prepare(sql).all();
		if (!Array.isArray(data) || data.length === 0) {
			return { error: 'No data found. Try a different time range or filter.' };
		}
		columns = data.length > 0 ? Object.keys(data[0]) : [];
		// Validate axes
		if (xAxis && !columns.includes(xAxis)) {
			return { error: `xAxis column '${xAxis}' not found in result.`, suggestion: 'Try a different query.' };
		}
		if (yAxis && Array.isArray(yAxis)) {
			for (const y of yAxis) {
				if (!columns.includes(y)) {
					return { error: `yAxis column '${y}' not found in result.`, suggestion: 'Try a different query.' };
				}
			}
		}
	} catch (e) {
		return { error: 'SQL execution failed: ' + e.message, suggestion: 'Try rephrasing your query.' };
	}
	return { ...aiResponse, rawData: data, columns };
}

module.exports = {
	processQuery,
	executeAndReturn,
	chartTypes
};
