import fs from 'fs';
import path from 'path';
import { pool } from '../config/db';

async function migrate() {
  const filePath = path.resolve(__dirname, '../../migrations/003_staff_management.sql');
  const sql = fs.readFileSync(filePath, 'utf-8');
  console.log(`  📄 Applying: 003_staff_management.sql`);
  try {
    await pool.query(sql);
    console.log(`  ✅ Applied: 003_staff_management.sql`);
  } catch (error: any) {
    console.error(`  ❌ Failed: `, error);
  }
  process.exit(0);
}
migrate();
