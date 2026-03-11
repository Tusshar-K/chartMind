// SQLite DB connection and helper for QueryDash
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'querydash.db');
const db = new Database(dbPath);

// Helper: Get all tables, columns, and row counts
function getTablesAndColumns() {
	const tables = db.prepare(`
		SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';
	`).all();
	return tables.map(({ name }) => {
		const columns = db.prepare(`PRAGMA table_info(${name})`).all().map(col => col.name);
		const rowCount = db.prepare(`SELECT COUNT(*) as count FROM ${name}`).get().count;
		return { name, columns, rowCount };
	});
}

module.exports = {
	db,
	getTablesAndColumns
};
