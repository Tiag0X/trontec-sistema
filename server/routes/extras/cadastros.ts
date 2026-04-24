import express from 'express';
import { db } from '../../db/index.js';
import { clients, employees, reasons, extraPrices } from '../../db/schema.js';
import { requireAuth } from '../../middleware/auth.js';
import { eq, sql } from 'drizzle-orm';

const router = express.Router();

// ═══════════════════════════════════════════════════
// CONDOMINIOS — Proxy que lê de "clients" (CRM)
// Mantém compatibilidade com frontend legado
// ═══════════════════════════════════════════════════
router.get('/condominios', requireAuth, async (_req, res) => {
  try {
    const items = await db.select({
      id: clients.id,
      nome: clients.name,
      endereco: sql`COALESCE(${clients.street} || ', ' || ${clients.number} || ' - ' || ${clients.neighborhood} || ' - ' || ${clients.city} || '/' || ${clients.state}, '')`,
      ativo: sql`CASE WHEN ${clients.status} = 'active' THEN 1 ELSE 0 END`
    })
    .from(clients)
    .orderBy(clients.name);
    
    return res.json(items);
  } catch (err) {
    console.error('Error GET /api/extras/condominios:', err);
    return res.status(500).json({ error: 'Failed to list condominios (from clients)' });
  }
});

// ═══════════════════════════════════════════════════
// COLABORADORES (Employees)
// ═══════════════════════════════════════════════════
router.get('/colaboradores', requireAuth, async (req, res) => {
  try {
    const showAll = req.query.all === 'true';
    const items = await db.select({
      id: employees.id,
      nome: employees.name,
      cpf: employees.document,
      setor: employees.department,
      ativo: employees.isActive,
    }).from(employees).orderBy(employees.name);
    
    if (!showAll) {
      return res.json(items.filter(i => i.ativo));
    }
    return res.json(items);
  } catch (err) {
    console.error('Error GET /api/extras/colaboradores:', err);
    return res.status(500).json({ error: 'Failed to list colaboradores' });
  }
});

router.post('/colaboradores', requireAuth, async (req, res) => {
  const { nome, cpf, setor } = req.body;
  if (!nome) return res.status(400).json({ error: 'Nome é obrigatório' });
  
  const id = `emp-${Date.now()}`;
  const now = new Date().toISOString();
  try {
    await db.insert(employees).values({
      id, name: nome, document: cpf || '', department: setor || 'Portaria',
      isActive: true, createdAt: now, updatedAt: now
    });
    return res.json({ id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create' });
  }
});

router.put('/colaboradores/:id', requireAuth, async (req, res) => {
  const { nome, cpf, setor } = req.body;
  try {
    await db.update(employees).set({
      name: nome, document: cpf || '', department: setor || 'Portaria',
      updatedAt: new Date().toISOString()
    }).where(eq(employees.id, req.params.id));
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update' });
  }
});

router.patch('/colaboradores/:id/status', requireAuth, async (req, res) => {
  try {
    const item = await db.select().from(employees).where(eq(employees.id, req.params.id)).get();
    if (!item) return res.status(404).json({ error: 'Not found' });
    
    await db.update(employees).set({
      isActive: !item.isActive, updatedAt: new Date().toISOString()
    }).where(eq(employees.id, req.params.id));
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to toggle status' });
  }
});

// ═══════════════════════════════════════════════════
// MOTIVOS (Reasons)
// ═══════════════════════════════════════════════════
router.get('/motivos', requireAuth, async (req, res) => {
  try {
    const showAll = req.query.all === 'true';
    const items = await db.select({
      id: reasons.id,
      nome: reasons.name,
      tipo: reasons.type,
      ativo: reasons.isActive,
    }).from(reasons).orderBy(reasons.name);
    
    if (!showAll) return res.json(items.filter(i => i.ativo));
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to list motivos' });
  }
});

router.post('/motivos', requireAuth, async (req, res) => {
  const { nome, tipo } = req.body;
  if (!nome) return res.status(400).json({ error: 'Nome é obrigatório' });
  
  const id = `rsn-${Date.now()}`;
  const now = new Date().toISOString();
  try {
    await db.insert(reasons).values({
      id, name: nome, type: tipo || 'extra',
      isActive: true, createdAt: now, updatedAt: now
    });
    return res.json({ id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create' });
  }
});

router.put('/motivos/:id', requireAuth, async (req, res) => {
  const { nome, tipo } = req.body;
  try {
    await db.update(reasons).set({
      name: nome, type: tipo || 'extra',
      updatedAt: new Date().toISOString()
    }).where(eq(reasons.id, req.params.id));
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update' });
  }
});

router.patch('/motivos/:id/status', requireAuth, async (req, res) => {
  try {
    const item = await db.select().from(reasons).where(eq(reasons.id, req.params.id)).get();
    if (!item) return res.status(404).json({ error: 'Not found' });
    
    await db.update(reasons).set({
      isActive: !item.isActive, updatedAt: new Date().toISOString()
    }).where(eq(reasons.id, req.params.id));
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to toggle status' });
  }
});

// ═══════════════════════════════════════════════════
// PRECOS (Extra Prices) — Migrado para Drizzle ORM
// ═══════════════════════════════════════════════════
router.get('/precos', requireAuth, async (req, res) => {
  try {
    const showAll = req.query.all === 'true';

    const items = await db.select({
      id: extraPrices.id,
      nome: extraPrices.name,
      valor_hora: extraPrices.costHour,
      valor_6h: extraPrices.sale6h,
      valor_12h: extraPrices.sale12h,
      valor_venda: extraPrices.saleHour,
      valor_venda_6h: extraPrices.sale6h,
      valor_venda_12h: extraPrices.sale12h,
      ativo: extraPrices.isActive,
    }).from(extraPrices).orderBy(extraPrices.name);
    
    if (!showAll) return res.json(items.filter((i) => i.ativo));
    return res.json(items);
  } catch (err) {
    console.error('Error GET /api/extras/precos:', err);
    return res.status(500).json({ error: 'Failed to list precos' });
  }
});

router.post('/precos', requireAuth, async (req, res) => {
  const { nome, valor_hora, valor_6h, valor_12h, valor_venda, valor_venda_6h, valor_venda_12h } = req.body;
  if (!nome) return res.status(400).json({ error: 'Nome é obrigatório' });
  
  const id = `prc-${Date.now()}`;
  const now = new Date().toISOString();
  try {
    await db.insert(extraPrices).values({
      id,
      name: nome,
      costHour: Number(valor_hora) || 0,
      saleHour: Number(valor_venda) || 0,
      sale6h: Number(valor_venda_6h || valor_6h) || 0,
      sale12h: Number(valor_venda_12h || valor_12h) || 0,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
    return res.json({ id });
  } catch (err) {
    console.error('Error POST /api/extras/precos:', err);
    return res.status(500).json({ error: 'Failed to create' });
  }
});

router.put('/precos/:id', requireAuth, async (req, res) => {
  const { nome, valor_hora, valor_6h, valor_12h, valor_venda, valor_venda_6h, valor_venda_12h } = req.body;
  try {
    await db.insert(extraPrices).values({
      id: req.params.id,
      name: nome,
      costHour: Number(valor_hora) || 0,
      saleHour: Number(valor_venda) || 0,
      sale6h: Number(valor_venda_6h || valor_6h) || 0,
      sale12h: Number(valor_venda_12h || valor_12h) || 0,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }).onConflictDoUpdate({
      target: extraPrices.id,
      set: {
        name: nome,
        costHour: Number(valor_hora) || 0,
        saleHour: Number(valor_venda) || 0,
        sale6h: Number(valor_venda_6h || valor_6h) || 0,
        sale12h: Number(valor_venda_12h || valor_12h) || 0,
        updatedAt: new Date().toISOString(),
      }
    });
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update' });
  }
});

router.patch('/precos/:id/status', requireAuth, async (req, res) => {
  try {
    const item = await db.select({ isActive: extraPrices.isActive })
      .from(extraPrices)
      .where(eq(extraPrices.id, req.params.id))
      .get();

    if (!item) return res.status(404).json({ error: 'Not found' });
    
    await db.update(extraPrices).set({
      isActive: !item.isActive,
      updatedAt: new Date().toISOString(),
    }).where(eq(extraPrices.id, req.params.id));

    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to toggle status' });
  }
});

export default router;
