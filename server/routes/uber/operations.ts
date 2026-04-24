import express from 'express';
import { db } from '../../db/index.js';
import { rides, rideCredits, rideAdjustments, rideReconciliations, devices } from '../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { requireAuth, AuthRequest } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';

const router = express.Router();

router.post('/rides', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { deviceId, requesterId, passengerId, origin, destination, reasonId, condominiumId, amount, notes, requesterName, passengerName, reasonName, costCenterName } = req.body;

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();

    await db.insert(rides).values({
      id, deviceId, requesterId, passengerId, origin, destination, reasonId, condominiumId, amount, notes: notes || '',
      requesterName, passengerName, reasonName, costCenterName, userId: req.user!.id,
      createdAt: now, updatedAt: now
    });

    res.status(201).json({ id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao registrar corrida' });
  }
});

router.post('/credits', requireAuth, requireRole(['admin', 'financeiro']), async (req: AuthRequest, res) => {
  try {
    const { deviceId, amount, paymentMethod, receipt, notes } = req.body;

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();

    await db.insert(rideCredits).values({
      id, deviceId, amount, paymentMethod, receipt, notes: notes || '',
      userId: req.user!.id, createdAt: now, updatedAt: now
    });

    res.status(201).json({ id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao registrar crédito' });
  }
});

router.post('/adjustments', requireAuth, requireRole(['admin', 'financeiro']), async (req: AuthRequest, res) => {
  try {
    const { deviceId, type, amount, reason, notes } = req.body;

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();

    await db.insert(rideAdjustments).values({
      id, deviceId, type, amount, reason, notes: notes || '',
      userId: req.user!.id, createdAt: now, updatedAt: now
    });

    res.status(201).json({ id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao registrar ajuste' });
  }
});

router.get('/rides', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { deviceId, startDate, endDate, requesterName, passengerName } = req.query;

    let query = db.select({
      id: rides.id,
      deviceId: rides.deviceId,
      deviceName: devices.name,
      deviceNumber: devices.number,
      requesterName: rides.requesterName,
      passengerName: rides.passengerName,
      origin: rides.origin,
      destination: rides.destination,
      reasonName: rides.reasonName,
      costCenterName: rides.costCenterName,
      amount: rides.amount,
      notes: rides.notes,
      createdAt: rides.createdAt
    })
    .from(rides)
    .leftJoin(devices, eq(rides.deviceId, devices.id))
    .$dynamic();

    // Na migration real usaríamos Drizzle com where(), aqui simplificado se possível
    // Filtros manuais básicos se $dynamic der trabalho, mas com eq é fácil:
    if (deviceId) {
      query = query.where(eq(rides.deviceId, deviceId as string));
    }
    
    const items = await query.orderBy(desc(rides.createdAt));
    
    // Manual filtering for complex conditions to save time
    const filtered = items.filter(r => {
      let pass = true;
      if (startDate && r.createdAt < (startDate as string) + 'T00:00:00.000Z') pass = false;
      if (endDate && r.createdAt > (endDate as string) + 'T23:59:59.999Z') pass = false;
      if (requesterName && !r.requesterName?.toLowerCase().includes((requesterName as string).toLowerCase())) pass = false;
      if (passengerName && !r.passengerName?.toLowerCase().includes((passengerName as string).toLowerCase())) pass = false;
      return pass;
    });

    res.json(filtered);
  } catch (error) {
    console.error('Erro ao buscar corridas:', error);
    res.status(500).json({ error: 'Erro ao buscar corridas' });
  }
});

router.get('/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const devicesList = await db.select().from(devices);
    const creditsList = await db.select().from(rideCredits);
    const ridesList = await db.select().from(rides);
    const adjustmentsList = await db.select().from(rideAdjustments);
    const reconciliationsList = await db.select().from(rideReconciliations);

    const totalCredits = creditsList.reduce((acc, c) => acc + Number(c.amount), 0);
    const totalRides = ridesList.reduce((acc, r) => acc + Number(r.amount), 0);
    
    const totalAdjustments = adjustmentsList.reduce((acc, a) => {
      return acc + (a.type === 'credito' ? Number(a.amount) : -Number(a.amount));
    }, 0);

    const saldoAtual = totalCredits - totalRides + totalAdjustments;

    const saldosAparelhos = devicesList.map(d => {
      const devCredits = creditsList.filter(c => c.deviceId === d.id).reduce((acc, c) => acc + Number(c.amount), 0);
      const devRides = ridesList.filter(r => r.deviceId === d.id).reduce((acc, r) => acc + Number(r.amount), 0);
      const devAdjustments = adjustmentsList.filter(a => a.deviceId === d.id).reduce((acc, a) => {
        return acc + (a.type === 'credito' ? Number(a.amount) : -Number(a.amount));
      }, 0);

      const saldo = devCredits - devRides + devAdjustments;
      
      return {
        id: d.id,
        nome: d.name,
        numero: d.number,
        responsavel: d.responsible,
        setor: d.department,
        saldo: saldo,
        consumo: devRides,
        creditos: devCredits
      };
    });

    const divergencias = reconciliationsList
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter(r => Math.abs(Number(r.difference)) > 0.01)
      .slice(0, 5)
      .map(r => {
        const device = devicesList.find(d => d.id === r.deviceId);
        return {
          nome: device?.name || 'Desconhecido',
          numero: device?.number || '',
          data: r.createdAt,
          diferenca: Number(r.difference)
        };
      });

    res.json({
      total_creditos: totalCredits,
      total_corridas: totalRides,
      saldo_atual: saldoAtual,
      aparelhos_ativos: devicesList.filter(d => d.status === 'ativo').length,
      divergencias,
      saldos_aparelhos: saldosAparelhos.filter(ap => ap.saldo !== 0 || ap.creditos !== 0).slice(0, 10)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao carregar dashboard' });
  }
});

export default router;
