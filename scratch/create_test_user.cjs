const bcrypt = require('bcrypt');
const Database = require('better-sqlite3');
const db = new Database('proposals.sqlite');
const salt = bcrypt.genSaltSync(10);
const hash = bcrypt.hashSync('test123', salt);
try {
  db.prepare("DELETE FROM users WHERE email = 'test@trontec.com.br'").run();
  db.prepare("INSERT INTO users (id, name, email, password_hash, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
    'test-user', 'Tester', 'test@trontec.com.br', hash, 'admin', 1, new Date().toISOString(), new Date().toISOString()
  );
  console.log('Test user created successfully');
} catch (e) {
  console.error('Error creating test user:', e);
}
