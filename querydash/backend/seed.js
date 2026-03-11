// Seeds the SQLite database for QueryDash using Nykaa Digital Marketing CSV
const { db } = require('./db');
const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');

// Drop old tables
db.exec(`
  DROP TABLE IF EXISTS sales;
  DROP TABLE IF EXISTS employees;
  DROP TABLE IF EXISTS customers;
  DROP TABLE IF EXISTS website_traffic;
  DROP TABLE IF EXISTS nykaa_marketing;
`);

// Read CSV
const csvPath = path.join(__dirname, '..', 'data', 'Nykaa Digital Marketing.csv');
const raw = fs.readFileSync(csvPath, 'utf8');
// The CSV may have a binary preamble; find the header row
const headerIdx = raw.indexOf('Campaign_ID');
const csvContent = headerIdx > 0 ? raw.substring(headerIdx) : raw;

const result = Papa.parse(csvContent, { header: true, skipEmptyLines: true });
const { data, meta } = result;

if (!meta.fields || meta.fields.length === 0) {
  console.error('CSV has no columns. Aborting seed.');
  process.exit(1);
}

console.log(`Parsed ${data.length} rows with columns: ${meta.fields.join(', ')}`);

// Create table
const colDefs = meta.fields.map(col => {
  const snake = col.replace(/\s+/g, '_');
  // Detect numeric columns
  const sample = data.slice(0, 20).map(r => r[col]);
  const allNumeric = sample.every(v => v === '' || v === null || !isNaN(Number(v)));
  return `"${snake}" ${allNumeric ? 'REAL' : 'TEXT'}`;
}).join(', ');

const snakeFields = meta.fields.map(col => col.replace(/\s+/g, '_'));

db.exec(`CREATE TABLE nykaa_marketing (id INTEGER PRIMARY KEY AUTOINCREMENT, ${colDefs})`);

// Insert data
const placeholders = snakeFields.map(() => '?').join(',');
const insert = db.prepare(`INSERT INTO nykaa_marketing (${snakeFields.map(f => `"${f}"`).join(',')}) VALUES (${placeholders})`);

const insertMany = db.transaction((rows) => {
  for (const row of rows) {
    const values = meta.fields.map(f => {
      const val = row[f];
      if (val === '' || val === null || val === undefined) return null;
      return isNaN(Number(val)) ? val : Number(val);
    });
    insert.run(...values);
  }
});

insertMany(data);

console.log(`Database seeded successfully with ${data.length} rows in table 'nykaa_marketing'.`);
