import express from 'express';
import { db } from '../../db/index.js';
import { extraEntries, extraApprovals, employees, clients, reasons } from '../../db/schema.js';
import { requireAuth } from '../../middleware/auth.js';
import { eq, desc, and, between, sql, gte, lte } from 'drizzle-orm';

const router = express.Router();

// Lançamento Extra (List and Create)
router.get('/', requireAuth, async (req, res) => {
  try {
    const statusFilter = req.query.status as string;
    const inicio = req.query.inicio as string;
    const fim = req.query.fim as string;

    let query = db.select({
      id: extraEntries.id,
      date: extraEntries.date,
      employee_id: extraEntries.employeeId,
      condominium_id: extraEntries.condominiumId,
      reason_id: extraEntries.reasonId,
      entry_time: extraEntries.entryTime,
      exit_time: extraEntries.exitTime,
      cost_amount: extraEntries.costAmount,
      billing_amount: extraEntries.billingAmount,
      charge_condominium: extraEntries.chargeCondominium,
      own_transport: extraEntries.ownTransport,
      status: extraEntries.status,
      notes: extraEntries.notes,
      department: extraEntries.department,
      responsible_employee_id: extraEntries.responsibleEmployeeId,
      created_by_user_id: extraEntries.createdByUserId,
      paid_by_user_id: extraEntries.paidByUserId,
      created_at: extraEntries.createdAt,
      updated_at: extraEntries.updatedAt,
      colaborador_nome: employees.name,
      condominio_nome: clients.name,
      motivo_nome: reasons.name,
    })
    .from(extraEntries)
    .leftJoin(employees, eq(extraEntries.employeeId, employees.id))
    .leftJoin(clients, eq(extraEntries.condominiumId, clients.id))
    .leftJoin(reasons, eq(extraEntries.reasonId, reasons.id))
    .$dynamic();

    const conditions = [];

    if (statusFilter) {
      conditions.push(eq(extraEntries.status, statusFilter));
    }

    if (inicio && fim) {
      conditions.push(gte(extraEntries.date, inicio));
      conditions.push(lte(extraEntries.date, fim));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const items = await query.orderBy(desc(extraEntries.date), desc(extraEntries.createdAt));
    return res.json(items);
  } catch (err) {
    console.error('Error GET /api/extras:', err);
    return res.status(500).json({ error: 'Failed to fetch extra entries' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const data = req.body;
    console.log('[BACKEND /api/extras POST] Received data:', data);

    const id = `ext-${Date.now()}`;
    const now = new Date().toISOString();

    await db.insert(extraEntries).values({
      id,
      date: data.data,
      employeeId: data.colaborador_id || data.colaboradorId,
      condominiumId: data.condominio_id || data.condominioId,
      reasonId: data.motivo_id || data.motivoId,
      department: data.setor || 'Portaria',
      responsibleEmployeeId: data.responsavel_id || data.responsavelId || data.colaborador_id || data.colaboradorId,
      entryTime: data.horario_entrada || data.horaEntrada || null,
      exitTime: data.horario_saida || data.horaSaida || null,
      costAmount: Number(data.valor || data.valorCusto) || 0,
      billingAmount: Number(data.valor_faturamento || data.valorVenda) || 0,
      chargeCondominium: Boolean(data.cobrar_condominio ?? data.cobrarCondominio ?? false),
      ownTransport: Boolean(data.conducao_propria ?? data.transporteProprio ?? false),
      status: 'Pendente',
      notes: data.observacao || data.observacoes || null,
      createdByUserId: (req as any).user.id,
      createdAt: now,
      updatedAt: now,
    });

    return res.json({ id });
  } catch (err) {
    console.error('Error POST /api/extras:', err);
    return res.status(500).json({ error: 'Failed to create extra entry' });
  }
});

// Aprovar Extra
router.patch('/:id/aprovar', requireAuth, async (req, res) => {
  try {
    const { aprovado, justificativa } = req.body;
    const id = req.params.id;
    const userId = (req as any).user.id;
    const now = new Date().toISOString();
    
    const newStatus = aprovado ? 'Aprovado' : 'Reprovado';

    // Update entry status
    await db.update(extraEntries)
      .set({ status: newStatus, updatedAt: now })
      .where(eq(extraEntries.id, id));

    // Insert approval record
    await db.insert(extraApprovals).values({
      id: `eap-${Date.now()}`,
      extraEntryId: id,
      approvedByUserId: userId,
      approved: aprovado,
      justification: justificativa || null,
      createdAt: now,
      updatedAt: now,
    });

    return res.json({ success: true });
  } catch (err) {
    console.error('Error PATCH /api/extras/:id/aprovar:', err);
    return res.status(500).json({ error: 'Failed to approve/reject' });
  }
});

// Pagar Extra
router.patch('/:id/pagar', requireAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const userId = (req as any).user.id;
    const now = new Date().toISOString();

    await db.update(extraEntries)
      .set({ status: 'Pago', paidByUserId: userId, updatedAt: now })
      .where(eq(extraEntries.id, id));

    return res.json({ success: true });
  } catch (err) {
    console.error('Error PATCH /api/extras/:id/pagar:', err);
    return res.status(500).json({ error: 'Failed to pay' });
  }
});

// Dashboard de Extras
router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const stats = await db.select({
      pendentes: sql<number>`COUNT(CASE WHEN ${extraEntries.status} = 'Pendente' THEN 1 END)`,
      aprovados: sql<number>`COUNT(CASE WHEN ${extraEntries.status} = 'Aprovado' THEN 1 END)`,
      valor_pago: sql<number>`COALESCE(SUM(CASE WHEN ${extraEntries.status} = 'Pago' THEN ${extraEntries.costAmount} ELSE 0 END), 0)`,
      valor_faturar: sql<number>`COALESCE(SUM(CASE WHEN ${extraEntries.status} = 'Aprovado' THEN ${extraEntries.billingAmount} ELSE 0 END), 0)`,
    }).from(extraEntries).get();

    return res.json(stats || { pendentes: 0, aprovados: 0, valor_pago: 0, valor_faturar: 0 });
  } catch (err) {
    console.error('Error GET /api/extras/dashboard:', err);
    return res.status(500).json({ error: 'Failed to get dashboard stats' });
  }
});

export default router;
