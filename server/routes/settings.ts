import express from 'express';
import { db } from '../db/index.ts';
import { settings } from '../db/schema.ts';
import { requireAuth } from '../middleware/auth.ts';
import { eq } from 'drizzle-orm';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const results = await db.select({ data: settings.data }).from(settings).where(eq(settings.id, 'default')).limit(1);
    const row = results[0];
    if (row && row.data) {
      return res.json(JSON.parse(row.data));
    }
    return res.json(null);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load settings' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const data = req.body;
    if (!data) return res.status(400).json({ error: 'Settings data is required' });
    
    const now = new Date().toISOString();
    
    await db.insert(settings)
      .values({
        id: 'default',
        data: JSON.stringify(data),
        updatedAt: now
      })
      .onConflictDoUpdate({
        target: settings.id,
        set: {
          data: JSON.stringify(data),
          updatedAt: now
        }
      });
      
    return res.json({ success: true });
  } catch (err) {
    console.error('Error in POST /api/settings:', err);
    return res.status(500).json({ error: 'Failed to save settings' });
  }
});

export default router;
