import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';

const COMERCIAL_DB = path.resolve('../proposta-comercial-trontec/proposals.sqlite');
const UBER_DB = path.resolve('../trontec - uber/database.sqlite');
const TARGET_DB = path.resolve('./proposals.sqlite');

console.log('--- Trontec Migration Script ---');

const comercial = new Database(COMERCIAL_DB, { fileMustExist: true });
const uber = new Database(UBER_DB, { fileMustExist: true });
const target = new Database(TARGET_DB, { fileMustExist: true });

target.pragma('foreign_keys = OFF');

// Helper
function copyTable(sourceDb: Database.Database, targetDb: Database.Database, tableName: string, excludeCols: string[] = []) {
  console.log(`Migrating ${tableName}...`);
  try {
    const rows = sourceDb.prepare(`SELECT * FROM ${tableName}`).all();
    if (rows.length === 0) return;

    let columns = Object.keys(rows[0] as object);
    columns = columns.filter(c => !excludeCols.includes(c));

    const placeholders = columns.map(() => '?').join(', ');
    const stmt = targetDb.prepare(`INSERT OR IGNORE INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders})`);
    
    let count = 0;
    targetDb.transaction(() => {
      for (const row of rows) {
        stmt.run(columns.map(c => (row as any)[c]));
        count++;
      }
    })();
    console.log(`  Migrated ${count} rows.`);
  } catch (err: any) {
    console.error(`  Error migrating ${tableName}: ${err.message}`);
  }
}

// 1. Comercial Tables (Direct copy)
copyTable(comercial, target, 'companies');
copyTable(comercial, target, 'leads', ['company']); // remove old company col
copyTable(comercial, target, 'professional_managers');
copyTable(comercial, target, 'clients');
copyTable(comercial, target, 'settings');
copyTable(comercial, target, 'proposals');
copyTable(comercial, target, 'contracts');
copyTable(comercial, target, 'parametros');
copyTable(comercial, target, 'equipamentos');
copyTable(comercial, target, 'pricing_simulations');

// 2. Uber Tables
console.log('Migrating Uber tables...');

const usuarios = uber.prepare('SELECT * FROM usuarios').all();
const insertUser = target.prepare(`INSERT OR IGNORE INTO users (id, name, email, password_hash, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
target.transaction(() => {
  for (const u of usuarios as any[]) {
    const hash = u.senha_hash || u.password_hash || '$2b$10$X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X8X'; 
    insertUser.run(
      `uber-${u.id}`, u.nome, u.email, hash, u.papel || 'admin', u.ativo ? 1 : 0, 
      u.created_at || new Date().toISOString(), u.updated_at || new Date().toISOString()
    );
  }
})();
console.log(`  Migrated ${usuarios.length} users.`);

const aparelhos = uber.prepare('SELECT * FROM aparelhos').all();
const insertDevice = target.prepare(`INSERT OR IGNORE INTO devices (id, name, number, responsible, department, status, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
target.transaction(() => {
  for (const a of aparelhos as any[]) {
    insertDevice.run(
      `dev-${a.id}`, a.nome, a.numero, a.responsavel, a.setor, a.status, a.observacao || '', 
      a.created_at || new Date().toISOString(), a.updated_at || new Date().toISOString()
    );
  }
})();
console.log(`  Migrated ${aparelhos.length} devices.`);

const creditos = uber.prepare('SELECT * FROM creditos').all();
const insertCredito = target.prepare(`INSERT OR IGNORE INTO ride_credits (id, device_id, amount, payment_method, receipt, user_id, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
target.transaction(() => {
  for (const c of creditos as any[]) {
    insertCredito.run(
      `cred-${c.id}`, `dev-${c.aparelho_id}`, c.valor, c.forma_pagamento, c.comprovante || '', `uber-${c.usuario_id}`, c.observacao || '',
      c.created_at || new Date().toISOString(), c.updated_at || new Date().toISOString()
    );
  }
})();
console.log(`  Migrated ${creditos.length} credits.`);

try {
  const corridas = uber.prepare('SELECT * FROM corridas').all();
  // Using some defaults for new required relational IDs
  const dummyEmployee = 'emp-unknown';
  const dummyCondominium = 'cond-unknown';
  const dummyReason = 'reason-unknown';

  // Ensure these dummy entities exist so we don't fail later when we turn on FKs (or just keep them disabled for now, but better to insert them)
  const insertEmp = target.prepare(`INSERT OR IGNORE INTO employees (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)`);
  insertEmp.run(dummyEmployee, 'Desconhecido', new Date().toISOString(), new Date().toISOString());

  const insertCond = target.prepare(`INSERT OR IGNORE INTO condominiums (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)`);
  insertCond.run(dummyCondominium, 'Desconhecido', new Date().toISOString(), new Date().toISOString());

  const insertReason = target.prepare(`INSERT OR IGNORE INTO reasons (id, name, type, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`);
  insertReason.run(dummyReason, 'Desconhecido', 'uber', new Date().toISOString(), new Date().toISOString());

  const insertCorrida = target.prepare(`INSERT OR IGNORE INTO rides (id, device_id, requester_id, passenger_id, requester_name, passenger_name, origin, destination, reason_id, reason_name, condominium_id, cost_center_name, amount, user_id, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  target.transaction(() => {
    for (const c of corridas as any[]) {
      insertCorrida.run(
        `ride-${c.id}`, `dev-${c.aparelho_id}`, dummyEmployee, dummyEmployee, c.solicitante, c.passageiro, c.origem, c.destino, dummyReason, c.motivo, dummyCondominium, c.centro_custo, c.valor, `uber-${c.usuario_id}`, c.observacao || '',
        c.created_at || new Date().toISOString(), c.updated_at || new Date().toISOString()
      );
    }
  })();
  console.log(`  Migrated ${corridas.length} rides.`);
} catch (err: any) {
  console.error('Error rides:', err.message);
}

target.pragma('foreign_keys = ON');
console.log('--- Migration Completed ---');
