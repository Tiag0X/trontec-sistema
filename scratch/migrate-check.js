const sqlite = require('better-sqlite3');
const db = sqlite('../trontec - uber/database.sqlite');
console.log(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all());
