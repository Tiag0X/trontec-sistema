const sqlite = require('better-sqlite3');
const db = sqlite('../trontec - uber/database.sqlite');
console.log('colaboradores:', db.prepare("PRAGMA table_info(colaboradores)").all());
console.log('motivos:', db.prepare("PRAGMA table_info(motivos)").all());
console.log('extras_precos:', db.prepare("PRAGMA table_info(extras_precos)").all());
console.log('prestadores:', db.prepare("PRAGMA table_info(prestadores)").all());
