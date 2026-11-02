import { db } from './index.js';

async function seed() {
  try {
    console.log('🌱 Seeding PostgreSQL database with demo orders...');
    await db.seedPostgres();
    console.log('✨ Seed complete!');
    process.exit(0);
  } catch (err: any) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
}

seed();
