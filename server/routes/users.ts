import express from 'express';
import bcrypt from 'bcrypt';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq, ne } from 'drizzle-orm';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Middleware to ensure only admins can access user management
const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  if ((req as any).user?.role !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
  }
  next();
};

// GET all users
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const allUsers = await db.select({
      id: users.id,
      nome: users.name,
      email: users.email,
      papel: users.role,
      criado_em: users.createdAt,
      ativo: users.isActive
    }).from(users).orderBy(users.name);
    
    return res.json(allUsers);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao listar usuários' });
  }
});

// POST new user
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { nome, email, senha, papel } = req.body;
    
    if (!nome || !email || !senha) {
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios.' });
    }

    // Check if email exists
    const existing = await db.select().from(users).where(eq(users.email, email)).get();
    if (existing) {
      return res.status(400).json({ error: 'Email já cadastrado.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(senha, salt);

    await db.insert(users).values({
      name: nome,
      email: email,
      passwordHash: passwordHash,
      role: papel || 'operacao',
      isActive: true
    });

    return res.status(201).json({ message: 'Usuário cadastrado com sucesso' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao criar usuário' });
  }
});

// PUT update user
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const { nome, email, senha, papel } = req.body;

    // Se for o admin principal, impedir alteração de papel
    if (email === 'admin@trontec.com.br' && papel !== 'admin') {
      return res.status(400).json({ error: 'O papel do administrador principal não pode ser alterado.' });
    }

    const updateData: any = {
      name: nome,
      email: email,
      role: papel,
      updatedAt: new Date().toISOString()
    };

    if (senha && senha.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      updateData.passwordHash = await bcrypt.hash(senha, salt);
    }

    await db.update(users).set(updateData).where(eq(users.id, id));

    return res.json({ message: 'Usuário atualizado com sucesso' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao atualizar usuário' });
  }
});

// DELETE user
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    
    const userToDel = await db.select().from(users).where(eq(users.id, id)).get();
    if (!userToDel) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    if (userToDel.email === 'admin@trontec.com.br') {
      return res.status(400).json({ error: 'Não é possível excluir o administrador principal.' });
    }

    await db.delete(users).where(eq(users.id, id));

    return res.json({ message: 'Usuário excluído com sucesso' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao excluir usuário' });
  }
});

export default router;
