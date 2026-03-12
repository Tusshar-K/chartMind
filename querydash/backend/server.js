// Express server entrypoint for QueryDash
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const Papa = require('papaparse');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config();
const { v4: uuidv4 } = require('uuid');

const { db, getTablesAndColumns } = require('./db');
const { processQuery, executeAndReturn } = require('./aiService');
const { overrideChartType } = require('./chartSelector');

const app = express();
const PORT = process.env.PORT || 3143;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// File upload config
const upload = multer({ dest: path.join(__dirname, 'uploads') });

// Health check
app.get('/api/health', (req, res) => {
	res.json({ status: 'ok', time: new Date().toISOString() });
});

// Get all tables/columns/row counts
app.get('/api/tables', (req, res) => {
	try {
		const tables = getTablesAndColumns();
		res.json({ success: true, tables });
	} catch (e) {
		res.status(500).json({ success: false, error: e.message });
	}
});

// Query endpoint
app.post('/api/query', async (req, res) => {
	const { query, conversationHistory = [], sessionId, activeTable } = req.body;
	const start = Date.now();
	try {
		const availableTables = getTablesAndColumns();
		const aiResp = await processQuery(query, conversationHistory, availableTables, activeTable);
		if (aiResp.error) {
			return res.status(400).json({ success: false, error: aiResp.error, suggestion: aiResp.suggestion, blocked: aiResp.blocked || false });
		}
		const exec = executeAndReturn(aiResp, db);
		if (exec.error) {
			return res.status(400).json({ success: false, error: exec.error, suggestion: exec.suggestion });
		}
		// Chart override
		const chartType = overrideChartType(exec);
		res.json({
			success: true,
			chartType,
			title: exec.title,
			description: exec.description,
			data: exec.rawData,
			xAxis: exec.xAxis,
			yAxis: exec.yAxis,
			color: exec.color,
			sql: exec.sql,
			clarification: exec.clarification || null,
			executionTime: Date.now() - start
		});
	} catch (e) {
		res.status(500).json({ success: false, error: e.message, suggestion: 'Try rephrasing your query.' });
	}
});

// CSV upload endpoint
app.post('/api/upload-csv', upload.single('file'), (req, res) => {
	if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded.' });
	const filePath = req.file.path;
	const fileName = path.parse(req.file.originalname).name.replace(/\W+/g, '_').toLowerCase();
	const tableName = fileName + '_' + uuidv4().split('-')[0];
	let csv;
	try {
		csv = fs.readFileSync(filePath, 'utf8');
	} catch (e) {
		console.error('File read error:', e.message);
		return res.status(500).json({ success: false, error: 'Failed to read uploaded file.' });
	}
	// Strip BOM if present
	if (csv.charCodeAt(0) === 0xFEFF) csv = csv.slice(1);

	Papa.parse(csv, {
		header: true,
		skipEmptyLines: true,
		complete: function(results) {
			const { data, meta } = results;
			if (!meta.fields || meta.fields.length === 0) {
				try { fs.unlinkSync(filePath); } catch (_) {}
				return res.status(400).json({ success: false, error: 'CSV has no columns.' });
			}
			// Sanitize column names: trim, replace problematic chars, drop empty
			const cleanFields = meta.fields
				.map(f => f.trim().replace(/[^\w\s]/g, '').replace(/\s+/g, '_'))
				.filter(f => f.length > 0);
			if (cleanFields.length === 0) {
				try { fs.unlinkSync(filePath); } catch (_) {}
				return res.status(400).json({ success: false, error: 'CSV has no valid columns after cleanup.' });
			}
			// Map original fields to clean fields
			const fieldMap = {};
			meta.fields.forEach((orig, i) => {
				const clean = orig.trim().replace(/[^\w\s]/g, '').replace(/\s+/g, '_');
				if (clean.length > 0) fieldMap[orig] = clean;
			});
			const columns = cleanFields.map(col => `"${col}" TEXT`).join(', ');
			try {
				db.exec(`CREATE TABLE IF NOT EXISTS "${tableName}" (${columns})`);
				const insert = db.prepare(`INSERT INTO "${tableName}" (${cleanFields.map(f => `"${f}"`).join(',')}) VALUES (${cleanFields.map(() => '?').join(',')})`);
				const insertMany = db.transaction((rows) => {
					for (const row of rows) {
						insert.run(Object.entries(fieldMap).map(([orig]) => row[orig] ?? null));
					}
				});
				insertMany(data);
				res.json({ success: true, table: tableName, columns: cleanFields, rowCount: data.length });
			} catch (e) {
				console.error('CSV import DB error:', e.message);
				res.status(500).json({ success: false, error: 'Failed to import CSV: ' + e.message });
			} finally {
				try { fs.unlinkSync(filePath); } catch (_) {}
			}
		},
		error: function(err) {
			console.error('CSV parse error:', err.message);
			try { fs.unlinkSync(filePath); } catch (_) {}
			res.status(500).json({ success: false, error: 'CSV parse error: ' + err.message });
		}
	});
});

// Auto-visualization endpoint — generates basic charts for a table
app.get('/api/auto-viz', (req, res) => {
	try {
		const tables = getTablesAndColumns();
		const tableName = req.query.table || (tables.length > 0 ? tables[0].name : null);
		if (!tableName) return res.status(400).json({ success: false, error: 'No table found.' });

		const tableInfo = tables.find(t => t.name === tableName);
		if (!tableInfo) return res.status(400).json({ success: false, error: `Table "${tableName}" not found.` });

		const columns = tableInfo.columns.filter(c => c !== 'id');
		// Detect column types by sampling
		const sample = db.prepare(`SELECT * FROM "${tableName}" LIMIT 100`).all();
		if (!sample.length) return res.json({ success: true, charts: [] });

		const numericCols = [];
		const categoricalCols = [];
		let dateCol = null;

		for (const col of columns) {
			const vals = sample.map(r => r[col]).filter(v => v != null && v !== '');
			if (vals.length === 0) continue;
			const numCount = vals.filter(v => !isNaN(Number(v))).length;
			if (numCount / vals.length > 0.8) {
				numericCols.push(col);
			} else {
				// Check if this looks like a date column
				const datePattern = /^\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}$|^\d{4}[-\/]\d{1,2}[-\/]\d{1,2}$/;
				const dateCount = vals.filter(v => datePattern.test(String(v))).length;
				if (dateCount / vals.length > 0.7 && !dateCol) {
					dateCol = col;
				} else {
					// Check cardinality for categorical
					const distinct = new Set(vals).size;
					if (distinct <= 30) categoricalCols.push({ name: col, cardinality: distinct });
				}
			}
		}

		categoricalCols.sort((a, b) => a.cardinality - b.cardinality);
		const charts = [];
		const idCounter = { n: 0 };
		const makeId = () => `auto_${tableName}_${idCounter.n++}`;

		// 1. Bar chart — top categorical by first big numeric
		if (categoricalCols.length > 0 && numericCols.length > 0) {
			const cat = categoricalCols[0].name;
			const num = numericCols.find(n => /revenue|sales|amount|total|impressions/i.test(n)) || numericCols[0];
			const sql = `SELECT "${cat}", ROUND(SUM(CAST("${num}" AS REAL)),2) as "${num}" FROM "${tableName}" GROUP BY "${cat}" ORDER BY SUM(CAST("${num}" AS REAL)) DESC LIMIT 15`;
			try {
				const data = db.prepare(sql).all();
				if (data.length > 0) charts.push({
					id: makeId(), chartType: 'bar', data, sql,
					xAxis: cat, yAxis: [num],
					title: `Total ${num.replace(/_/g, ' ')} by ${cat.replace(/_/g, ' ')}`,
					description: `Bar chart showing ${num.replace(/_/g, ' ')} across different ${cat.replace(/_/g, ' ')} categories.`,
					query: `Total ${num} by ${cat}`, success: true
				});
			} catch (_) {}
		}

		// 2. Pie chart — distribution of a categorical column
		if (categoricalCols.length > 0) {
			const cat = categoricalCols.find(c => /segment|type|category|audience|language/i.test(c.name)) || categoricalCols[0];
			const sql = `SELECT "${cat.name}", COUNT(*) as count FROM "${tableName}" GROUP BY "${cat.name}" ORDER BY count DESC LIMIT 10`;
			try {
				const data = db.prepare(sql).all();
				if (data.length > 1) charts.push({
					id: makeId(), chartType: 'pie', data, sql,
					xAxis: cat.name, yAxis: ['count'],
					title: `Distribution by ${cat.name.replace(/_/g, ' ')}`,
					description: `Breakdown of records across ${cat.name.replace(/_/g, ' ')} categories.`,
					query: `Distribution by ${cat.name}`, success: true
				});
			} catch (_) {}
		}

		// 3. Line chart — time trend if date column exists
		if (dateCol && numericCols.length > 0) {
			const num = numericCols.find(n => /revenue|sales|amount|total|impressions|clicks/i.test(n)) || numericCols[0];
			// Detect date format
			const sampleDate = String(sample[0][dateCol]);
			let monthExpr, orderExpr;
			if (/^\d{1,2}[-\/]/.test(sampleDate)) {
				// DD-MM-YYYY
				monthExpr = `SUBSTR("${dateCol}", 7, 4) || '-' || SUBSTR("${dateCol}", 4, 2)`;
				orderExpr = `SUBSTR("${dateCol}", 7, 4), SUBSTR("${dateCol}", 4, 2)`;
			} else {
				// YYYY-MM-DD
				monthExpr = `SUBSTR("${dateCol}", 1, 7)`;
				orderExpr = `SUBSTR("${dateCol}", 1, 7)`;
			}
			const sql = `SELECT ${monthExpr} as Month, ROUND(SUM(CAST("${num}" AS REAL)),2) as "${num}" FROM "${tableName}" GROUP BY Month ORDER BY ${orderExpr}`;
			try {
				const data = db.prepare(sql).all();
				if (data.length > 1) charts.push({
					id: makeId(), chartType: 'line', data, sql,
					xAxis: 'Month', yAxis: [num],
					title: `Monthly ${num.replace(/_/g, ' ')} Trend`,
					description: `Time series showing how ${num.replace(/_/g, ' ')} changes month over month.`,
					query: `Monthly ${num} trend`, success: true
				});
			} catch (_) {}
		}

		// 4. Scatter — two numeric columns correlation
		if (numericCols.length >= 2) {
			const n1 = numericCols.find(n => /cost|acquisition|spend/i.test(n)) || numericCols[0];
			const n2 = numericCols.find(n => n !== n1 && /roi|revenue|profit/i.test(n)) || numericCols.find(n => n !== n1) || numericCols[1];
			const sql = `SELECT CAST("${n1}" AS REAL) as "${n1}", CAST("${n2}" AS REAL) as "${n2}" FROM "${tableName}" ORDER BY RANDOM() LIMIT 200`;
			try {
				const data = db.prepare(sql).all();
				if (data.length > 2) charts.push({
					id: makeId(), chartType: 'scatter', data, sql,
					xAxis: n1, yAxis: [n2],
					title: `${n1.replace(/_/g, ' ')} vs ${n2.replace(/_/g, ' ')}`,
					description: `Scatter plot showing correlation between ${n1.replace(/_/g, ' ')} and ${n2.replace(/_/g, ' ')}.`,
					query: `${n1} vs ${n2} scatter`, success: true
				});
			} catch (_) {}
		}

		// 5. Funnel — if columns suggest a funnel (impressions > clicks > leads > conversions)
		const funnelCandidates = ['Impressions', 'Clicks', 'Leads', 'Conversions'].filter(f =>
			columns.some(c => c.toLowerCase() === f.toLowerCase())
		);
		if (funnelCandidates.length >= 3) {
			const selects = funnelCandidates.map(f => {
				const actual = columns.find(c => c.toLowerCase() === f.toLowerCase());
				return `ROUND(SUM(CAST("${actual}" AS REAL)),0) as "${actual}"`;
			});
			const sql = `SELECT ${selects.join(', ')} FROM "${tableName}"`;
			try {
				const row = db.prepare(sql).get();
				const data = funnelCandidates.map(f => {
					const actual = columns.find(c => c.toLowerCase() === f.toLowerCase());
					return { stage: actual, value: row[actual] };
				});
				charts.push({
					id: makeId(), chartType: 'funnel', data, sql,
					xAxis: 'stage', yAxis: ['value'],
					title: 'Marketing Funnel Overview',
					description: 'Funnel from impressions through conversions showing drop-off at each stage.',
					query: 'Marketing funnel', success: true
				});
			} catch (_) {}
		}

		// 6. Table — summary statistics
		if (numericCols.length > 0) {
			const topNums = numericCols.slice(0, 5);
			const selects = topNums.map(n =>
				`ROUND(AVG(CAST("${n}" AS REAL)),2) as "avg_${n}", ROUND(MIN(CAST("${n}" AS REAL)),2) as "min_${n}", ROUND(MAX(CAST("${n}" AS REAL)),2) as "max_${n}"`
			);
			const sql = `SELECT ${selects.join(', ')} FROM "${tableName}"`;
			try {
				const row = db.prepare(sql).get();
				const data = topNums.map(n => ({
					Metric: n.replace(/_/g, ' '),
					Average: row[`avg_${n}`],
					Minimum: row[`min_${n}`],
					Maximum: row[`max_${n}`]
				}));
				charts.push({
					id: makeId(), chartType: 'table', data, sql,
					xAxis: 'Metric', yAxis: ['Average', 'Minimum', 'Maximum'],
					title: 'Key Metrics Summary',
					description: 'Overview of average, minimum, and maximum values for key numeric fields.',
					query: 'Summary statistics', success: true
				});
			} catch (_) {}
		}

		res.json({ success: true, charts, table: tableName });
	} catch (e) {
		console.error('Auto-viz error:', e.message);
		res.status(500).json({ success: false, error: e.message });
	}
});

// 404 handler
app.use((req, res) => {
	res.status(404).json({ success: false, error: 'Not found' });
});

// Start server
app.listen(PORT, () => {
	console.log(`QueryDash backend running on port ${PORT}`);
});
