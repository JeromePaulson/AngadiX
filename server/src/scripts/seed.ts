import fs from 'fs';
import path from 'path';
import { pool } from '../config/db';

async function seed() {
  console.log('🌱 Seeding database...\n');

  const seedFile = path.resolve(__dirname, '../../seeds/seed.sql');
  const sql = fs.readFileSync(seedFile, 'utf-8');

  try {
    await pool.query(sql);
    console.log('✅ Seed data inserted successfully');
  } catch (error: any) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }

  await pool.end();
  process.exit(0);
}

seed();
