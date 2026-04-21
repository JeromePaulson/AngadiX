import fs from 'fs';
import path from 'path';
import { pool } from '../config/db';

async function migrate() {
  console.log('🔄 Running database migrations...\n');

  const migrationsDir = path.resolve(__dirname, '../../migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf-8');

    console.log(`  📄 Applying: ${file}`);
    try {
      await pool.query(sql);
      console.log(`  ✅ Applied: ${file}`);
    } catch (error: any) {
      console.error(`  ❌ Failed: ${file}`);
      console.error(`     ${error.message}`);
      process.exit(1);
    }
  }

  console.log('\n✅ All migrations applied successfully');
  await pool.end();
  process.exit(0);
}

migrate();
