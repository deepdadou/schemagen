import * as fs from 'fs';
import * as path from 'path';
import { getDatabase } from '../dialects/connection';

interface StatusOptions {
  dialect: string;
  conn?: string;
}

export async function statusCommand(options: StatusOptions): Promise<void> {
  const dialect = options.dialect.toLowerCase();
  const migrationsDir = path.resolve(process.cwd(), 'migrations');
  
  console.log(`Database Migration Status (${dialect})`);
  console.log('='.repeat(50));

  if (!fs.existsSync(migrationsDir)) {
    console.log('Migrations directory not found');
    return;
  }

  const db = await getDatabase(dialect, options.conn);

  // Check if migrations table exists
  try {
    await db.query('SELECT 1 FROM _schemagen_migrations LIMIT 1');
  } catch {
    console.log('Migrations table not initialized');
    console.log('\nRun "schemagen migrate" to initialize');
    await db.close();
    return;
  }

  // Get all migrations
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql') && !f.includes('_rollback'))
    .sort();

  const executed = await db.query('SELECT name, executed_at FROM _schemagen_migrations ORDER BY id');
  const executedMap = new Map(executed.map((row: any) => [row.name, row.executed_at]));

  console.log(`\nTotal migrations: ${files.length}`);
  console.log(`Executed: ${executed.length}`);
  console.log(`Pending: ${files.length - executed.length}`);
  console.log('');

  // Show status for each migration
  for (const file of files) {
    const executedAt = executedMap.get(file);
    if (executedAt) {
      console.log(`✓ ${file}`);
      console.log(`  Executed: ${executedAt}`);
    } else {
      console.log(`○ ${file} (pending)`);
    }
  }

  await db.close();
}
