import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Modules
import { closeBrowser } from './services/pdf.ts';

// Routes
import authRoutes from './routes/auth.ts';
import leadRoutes from './routes/leads.ts';
import clientRoutes from './routes/clients.ts';
import companyRoutes from './routes/companies.ts';
import proposalRoutes from './routes/proposals.ts';
import contractRoutes from './routes/contracts.ts';
import settingRoutes from './routes/settings.ts';
import userRoutes from './routes/users.ts';
import pricingRoutes from './routes/pricing.ts';
import managerRoutes from './routes/managers.ts';

// Uber Routes
import uberDeviceRoutes from './routes/uber/devices.ts';
import uberOperationRoutes from './routes/uber/operations.ts';

// Extras & Prestadores Routes
import extrasCadastrosRoutes from './routes/extras/cadastros.ts';
import extrasEntriesRoutes from './routes/extras/entries.ts';
import prestadoresRoutes from './routes/prestadores/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Environment Validation
if (process.env.NODE_ENV === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'supersecret' || process.env.JWT_SECRET === 'supersecreto123') {
    console.error('[FATAL] JWT_SECRET is not set or using insecure default in production!');
    process.exit(1);
  }
}

const app = express();

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
    : [process.env.APP_URL || 'http://localhost:3030', 'https://trontec-proposta.autosnexus.app'],
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Register Routes
app.use('/api/auth', authRoutes); // /api/auth/login
app.use('/api/leads', leadRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/proposals', proposalRoutes); // Also handles /api/proposals/generate-pdf
app.use('/api/contracts', contractRoutes); // Also handles /api/contracts/generate-contract-pdf
app.use('/api/settings', settingRoutes);
app.use('/api', pricingRoutes); // /api/parametros and /api/equipamentos
app.use('/api/professional-managers', managerRoutes);

// Register Uber Routes
app.use('/api/aparelhos', uberDeviceRoutes);
app.use('/api/uber', uberOperationRoutes);

// Register Extras Routes (Cadastros & Operations)
app.use('/api/extras', extrasCadastrosRoutes);
app.use('/api/extras', extrasEntriesRoutes);

// Register Prestadores Routes
app.use('/api/prestadores', prestadoresRoutes);

// Register Users Routes
app.use('/api/usuarios', userRoutes);

// Legacy / Compatibility Redirects (if any)
app.post('/api/pdf', (req, res) => res.redirect(307, '/api/proposals/generate-pdf'));
app.post('/api/pdf-contract', (req, res) => res.redirect(307, '/api/contracts/generate-contract-pdf'));

// Static Files & SPA Fallback
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));

  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API route not found' });
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Error Handling
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error('[ERROR] Global handler caught:', err);
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Payload too large' });
  }
  return res.status(500).json({ error: 'Internal server error', message: err?.message });
});

const port = Number(process.env.PORT || 4001);

// Startup
try {
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
    if (process.send) process.send('ready');
  });

  // Graceful Shutdown
  const gracefulShutdown = async (signal: string) => {
    console.log(`[SHUTDOWN] Received ${signal}.`);
    server.close(() => console.log('[SHUTDOWN] HTTP server closed.'));
    await closeBrowser();
    process.exit(0);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
} catch (err) {
  console.error('[FATAL] Failed to start server:', err);
  process.exit(1);
}
