import { db } from './db/index.ts';
import { companies, leads, clients } from './db/schema.ts';
import { eq, count } from 'drizzle-orm';

async function verify() {
  console.log('--- DRIZZLE ROUTE LOGIC VERIFICATION ---');
  
  try {
    // 1. Companies
    const companyCount = await db.select({ count: count() }).from(companies);
    console.log(`Companies in DB: ${companyCount[0].count}`);
    
    const allCompanies = await db.select().from(companies).limit(5);
    console.log('Sample Companies:', allCompanies.map(c => c.tradeName));

    // 2. Leads
    const leadCount = await db.select({ count: count() }).from(leads);
    console.log(`Leads in DB: ${leadCount[0].count}`);
    
    // 3. Clients
    const clientCount = await db.select({ count: count() }).from(clients);
    console.log(`Clients in DB: ${clientCount[0].count}`);

    console.log('\n--- SUCCESS: Drizzle logic can access all tables ---');
  } catch (err) {
    console.error('\n--- FAILURE: Error during verification ---');
    console.error(err);
    process.exit(1);
  }
}

verify();
