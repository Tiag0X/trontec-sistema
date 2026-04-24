import express from 'express';
import { db } from '../../db/index.js';
import { devices, rideCredits, rides, rideAdjustments } from '../../db/schema.js';
import { eq, or, like, desc } from 'drizzle-orm';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const { status, search } = req.query;
    
    let query = db.select().from(devices).$dynamic();
    
    // Na migration real usaríamos with(...) mas pra simplificar:
    if (status) query = query.where(eq(devices.status, status as string));
    
    const items = await query.orderBy(desc(devices.createdAt));
    
    // Filter search manually for now if simple
    const filtered = search 
      ? items.filter(d => d.name.toLowerCase().includes((search as string).toLowerCase()) || d.number.includes(search as string))
      : items;

    res.json(filtered);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar aparelhos' });
  }
});

router.post('/', requireAuth, requireRole(['admin', 'financeiro']), async (req, res) => {
  try {
    const { name, number, responsible, department, notes } = req.body;
    
    if (!name || !number || !responsible || !department) {
      res.status(400).json({ error: 'Campos obrigatórios faltando' });
      return;
    }
    
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();
    
    await db.insert(devices).values({
      id, name, number, responsible, department, notes: notes || '', 
      status: 'ativo', createdAt: now, updatedAt: now
    });
    
    res.status(201).json({ id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar aparelho' });
  }
});

router.put('/:id', requireAuth, requireRole(['admin', 'financeiro']), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, number, responsible, department, notes, status } = req.body;
    
    const now = new Date().toISOString();
    
    await db.update(devices)
      .set({
        name, number, responsible, department, notes, status, updatedAt: now
      })
      .where(eq(devices.id, id));
      
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao atualizar aparelho' });
  }
});

router.patch('/:id/status', requireAuth, requireRole(['admin', 'financeiro']), async (req, res) => {
  try {
    const { id } = req.params;
    const device = await db.select({ status: devices.status }).from(devices).where(eq(devices.id, id)).get();
    
    if (!device) return res.status(404).json({ error: 'Aparelho não encontrado' });
    
    const newStatus = device.status === 'ativo' ? 'inativo' : 'ativo';
    const now = new Date().toISOString();
    
    await db.update(devices)
      .set({ status: newStatus, updatedAt: now })
      .where(eq(devices.id, id));
      
    res.json({ success: true, status: newStatus });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao alterar status do aparelho' });
  }
});

router.get('/:id/extrato', requireAuth, requireRole(['admin', 'financeiro']), async (req, res) => {
  try {
    const { id } = req.params;
    
    const creditRows = await db.select().from(rideCredits).where(eq(rideCredits.deviceId, id));
    const rideRows = await db.select().from(rides).where(eq(rides.deviceId, id));
    const adjustmentRows = await db.select().from(rideAdjustments).where(eq(rideAdjustments.deviceId, id));

    const creditos = creditRows.map(c => ({ ...c, tipo: 'credito' }));
    const corridas = rideRows.map(c => ({ ...c, tipo: 'debito' }));
    const ajustes = adjustmentRows.map(c => ({ ...c, tipo: `ajuste_${c.type}` }));

    const extrato = [...creditos, ...corridas, ...ajustes].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    res.json(extrato);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar extrato' });
  }
});

export default router;
