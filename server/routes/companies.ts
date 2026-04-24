import express from 'express';
import { db } from '../db/index.ts';
import { companies } from '../db/schema.ts';
import { requireAuth } from '../middleware/auth.ts';
import { eq } from 'drizzle-orm';

const router = express.Router();

router.post('/', requireAuth, async (req, res) => {
  const { 
    legalName, tradeName, document, contact, 
    street, number, complement, neighborhood, city, state, zipCode,
    representativeName, representativeCpf, representativeRole,
    notes 
  } = req.body;
  if (!legalName || !tradeName) return res.status(400).json({ error: 'Legal name and trade name are required' });
  
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const now = new Date().toISOString();
  
  try {
    await db.insert(companies).values({
      id, legalName, tradeName, document: document || '', contact: contact || '', 
      street: street || '', number: number || '', complement: complement || '', 
      neighborhood: neighborhood || '', city: city || '', state: state || '', zipCode: zipCode || '',
      representativeName: representativeName || '', representativeCpf: representativeCpf || '', representativeRole: representativeRole || '',
      notes: notes || '', createdAt: now
    });
    return res.json({ id });
  } catch (err) {
    console.error('Error POST /api/companies:', err);
    return res.status(500).json({ error: 'Failed to create company' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  const { 
    legalName, tradeName, document, contact, 
    street, number, complement, neighborhood, city, state, zipCode,
    representativeName, representativeCpf, representativeRole,
    notes 
  } = req.body;
  if (!legalName || !tradeName) return res.status(400).json({ error: 'Legal name and trade name are required' });
  
  try {
    const result = await db.update(companies)
      .set({
        legalName, tradeName, document: document || '', contact: contact || '', 
        street: street || '', number: number || '', complement: complement || '', 
        neighborhood: neighborhood || '', city: city || '', state: state || '', zipCode: zipCode || '',
        representativeName: representativeName || '', representativeCpf: representativeCpf || '', representativeRole: representativeRole || '',
        notes: notes || ''
      })
      .where(eq(companies.id, id));
    
    return res.json({ id });
  } catch (err) {
    console.error('Error PUT /api/companies:', err);
    return res.status(500).json({ error: 'Failed to update company' });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const results = await db.select().from(companies).where(eq(companies.id, req.params.id)).limit(1);
    const row = results[0];
    if (!row) return res.status(404).json({ error: 'Not found' });
    return res.json(row);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch company' });
  }
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const items = await db.select().from(companies).orderBy(companies.createdAt);
    return res.json({ items });
  } catch (err) {
    console.error('Error GET /api/companies:', err);
    return res.status(500).json({ error: 'Failed to list companies' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.delete(companies).where(eq(companies.id, req.params.id));
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete company' });
  }
});

export default router;
