import express from 'express';
import { db } from '../db/index.ts';
import { leads } from '../db/schema.ts';
import { requireAuth } from '../middleware/auth.ts';
import { eq, desc, sql } from 'drizzle-orm';

const router = express.Router();

router.post('/', requireAuth, async (req, res) => {
  const { companyId, name, email, phone, contact, status, notes } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const now = new Date().toISOString();
  
  try {
    await db.insert(leads).values({
      id, 
      companyId: companyId || '', 
      name, 
      email: email || '', 
      phone: phone || '', 
      contact: contact || '', 
      status: status || 'new', 
      notes: notes || '', 
      createdAt: now, 
      updatedAt: now
    });
    return res.json({ id });
  } catch (err) {
    console.error('Error POST /api/leads:', err);
    return res.status(500).json({ error: 'Failed to create lead' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  const { companyId, name, email, phone, contact, status, notes } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  
  const now = new Date().toISOString();
  try {
    await db.update(leads)
      .set({
        companyId: companyId || '', 
        name, 
        email: email || '', 
        phone: phone || '', 
        contact: contact || '', 
        status: status || 'new', 
        notes: notes || '', 
        updatedAt: now
      })
      .where(eq(leads.id, id));
    
    return res.json({ id });
  } catch (err) {
    console.error('Error PUT /api/leads/:id:', err);
    return res.status(500).json({ error: 'Failed to update lead' });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const results = await db.select().from(leads).where(eq(leads.id, req.params.id)).limit(1);
    const row = results[0];
    if (!row) return res.status(404).json({ error: 'Not found' });
    return res.json(row);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch lead' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.delete(leads).where(eq(leads.id, req.params.id));
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete lead' });
  }
});

router.get('/', requireAuth, async (req, res) => {
  const limit = Math.max(1, Math.min(200, Number(req.query.limit ?? 50)));
  const offset = Math.max(0, Number(req.query.offset ?? 0));
  
  try {
    const items = await db.select()
      .from(leads)
      .orderBy(desc(leads.createdAt))
      .limit(limit)
      .offset(offset);
      
    const countRes = await db.select({ count: sql`count(*)` }).from(leads);
    const total = Number(countRes[0].count);
    
    return res.json({ items, paging: { limit, offset, total } });
  } catch (err) {
    console.error('Error GET /api/leads:', err);
    return res.status(500).json({ error: 'Failed to list leads' });
  }
});

export default router;
