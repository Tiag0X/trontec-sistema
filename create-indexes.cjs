const Database = require('better-sqlite3');
const db = new Database('./proposals.sqlite');

const indices = [
  // ride_credits
  { name: 'idx_ride_credits_device', table: 'ride_credits', col: 'device_id' },

  // rides
  { name: 'idx_rides_device', table: 'rides', col: 'device_id' },
  { name: 'idx_rides_condominium', table: 'rides', col: 'condominium_id' },

  // extra_entries
  { name: 'idx_extra_entries_status', table: 'extra_entries', col: 'status' },
  { name: 'idx_extra_entries_date', table: 'extra_entries', col: 'date' },
  { name: 'idx_extra_entries_condominium', table: 'extra_entries', col: 'condominium_id' },
  { name: 'idx_extra_entries_employee', table: 'extra_entries', col: 'employee_id' },

  // provider_services
  { name: 'idx_provider_services_status', table: 'provider_services', col: 'status' },
  { name: 'idx_provider_services_date', table: 'provider_services', col: 'date' },
  { name: 'idx_provider_services_condominium', table: 'provider_services', col: 'condominium_id' },
];

let created = 0;
let skipped = 0;

indices.forEach(idx => {
  try {
    db.prepare(`CREATE INDEX IF NOT EXISTS ${idx.name} ON ${idx.table}(${idx.col})`).run();
    console.log(`Created: ${idx.name}`);
    created++;
  } catch (e) {
    if (e.message.includes('already exists')) {
      skipped++;
    } else {
      console.log(`Error ${idx.name}: ${e.message}`);
    }
  }
});

console.log(`\nDone: ${created} created, ${skipped} skipped`);
