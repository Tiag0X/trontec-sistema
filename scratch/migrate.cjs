const sqlite = require('better-sqlite3');
const oldDb = sqlite('../trontec - uber/database.sqlite');
const newDb = sqlite('proposals.sqlite');

function migrate() {
  console.log('Migrating Colaboradores...');
  const colaboradores = oldDb.prepare('SELECT * FROM colaboradores').all();
  const insertEmp = newDb.prepare(`INSERT OR IGNORE INTO employees (id, name, document, department, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  newDb.transaction(() => {
    for (const c of colaboradores) {
      insertEmp.run(c.id, c.nome, c.cpf || null, c.setor || null, c.ativo ? 1 : 0, c.created_at, c.updated_at);
    }
  })();
  console.log(`Migrated ${colaboradores.length} colaboradores.`);

  console.log('Migrating Motivos...');
  const motivos = oldDb.prepare('SELECT * FROM motivos').all();
  const insertReason = newDb.prepare(`INSERT OR IGNORE INTO reasons (id, name, type, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`);
  newDb.transaction(() => {
    for (const m of motivos) {
      insertReason.run(m.id, m.nome, m.tipo || 'extra', m.ativo ? 1 : 0, m.created_at, m.updated_at);
    }
  })();
  console.log(`Migrated ${motivos.length} motivos.`);

  console.log('Migrating Extras Precos...');
  const precos = oldDb.prepare('SELECT * FROM extras_precos').all();
  const insertPrice = newDb.prepare(`INSERT OR IGNORE INTO extra_prices (id, name, cost_hour, sale_hour, sale_6h, sale_12h, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  newDb.transaction(() => {
    for (const p of precos) {
      insertPrice.run(p.id, p.nome, p.valor_hora || 0, p.valor_venda || 0, p.valor_venda_6h || p.valor_6h || 0, p.valor_venda_12h || p.valor_12h || 0, p.ativo ? 1 : 0, p.created_at, p.updated_at);
    }
  })();
  console.log(`Migrated ${precos.length} precos.`);

  console.log('Migrating Prestadores...');
  const prestadores = oldDb.prepare('SELECT * FROM prestadores').all();
  const insertProv = newDb.prepare(`
    INSERT OR IGNORE INTO service_providers 
    (id, legal_name, trade_name, person_type, document, phone, email, main_service_type, pix_key, bank, branch, account, beneficiary, is_active, notes, created_at, updated_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  newDb.transaction(() => {
    for (const p of prestadores) {
      insertProv.run(p.id, p.nome_razao_social, p.nome_fantasia || null, p.tipo_pessoa || 'PF', p.cpf_cnpj || null, p.telefone || null, p.email || null, p.tipo_servico_principal || null, p.chave_pix || null, p.banco || null, p.agencia || null, p.conta || null, p.favorecido || null, p.ativo ? 1 : 0, p.observacao || null, p.created_at, p.updated_at);
    }
  })();
  console.log(`Migrated ${prestadores.length} prestadores.`);
}

migrate();
console.log('Migration completed.');
