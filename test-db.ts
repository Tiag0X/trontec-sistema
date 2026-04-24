import { db } from './server/db/index.ts';
import { proposals } from './server/db/schema.ts';

async function run() {
  try {
    await db.insert(proposals).values({
      id: 'test-id-2',
      companyId: null,
      data: '{}',
      createdAt: new Date().toISOString()
    });
    console.log('Success insert');
  } catch(e) {
    console.error('ERROR:', e);
  }
}
run();