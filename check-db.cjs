const Database = require('better-sqlite3');
const db = new Database('./proposals.sqlite');

// Check indexes
const indexes = db.prepare("SELECT name, tbl_name, sql FROM sqlite_master WHERE type='index' AND sql IS NOT NULL").all();
console.log('Indexes:');
indexes.forEach(idx => console.log(`  ${idx.name} on ${idx.tbl_name}`));

// Check extra_entries columns
console.log('\nextra_entries columns:');
const cols = db.prepare("PRAGMA table_info(extra_entries)").all();
cols.forEach(c => console.log(`  ${c.name} (${c.type})${c.notnull ? ' NOT NULL' : ''}`));
