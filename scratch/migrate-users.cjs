const sqlite = require('better-sqlite3');
const oldDb = sqlite('../trontec - uber/database.sqlite');
const newDb = sqlite('proposals.sqlite');

function migrateUsers() {
  console.log('Migrating Usuários...');
  const usuarios = oldDb.prepare('SELECT * FROM usuarios').all();
  
  const insertUser = newDb.prepare(`
    INSERT OR IGNORE INTO users (name, email, password_hash, role, is_active, created_at, updated_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  newDb.transaction(() => {
    for (const u of usuarios) {
      if (u.email === 'admin@trontec.com.br') continue; // Ignorar o admin principal caso já exista de outra forma, mas no legado parece ser tiago@trontec.com.br
      
      insertUser.run(
        u.nome,
        u.email,
        u.senha,
        u.papel,
        u.ativo ? 1 : 0,
        u.created_at,
        u.updated_at
      );
    }
  })();
  console.log(`Migrated ${usuarios.length} usuários.`);
}

migrateUsers();
