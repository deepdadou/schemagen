import * as fs from 'fs';
import * as path from 'path';
import { getDatabase } from '../dialects/connection';

interface MigrateOptions {
  dialect: string;
  conn?: string;
}

export async function migrateCommand(options: MigrateOptions): Promise<void> {
  const dialect = options.dialect.toLowerCase();
  const migrationsDir = path.resolve(process.cwd(), 'migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    console.error('Error: Migrations directory not found');
    console.log('Run "schemagen init" first or specify --output');
    process.exit(1);
  }

  // Get database connection
  const db = await getDatabase(dialect, options.conn);
  
  // Ensure migrations table exists
  await db.execute(`
    CREATE TABLE IF NOT EXISTS _schemagen_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Get executed migrations
  const executed = await db.query('SELECT name FROM _schemagen_migrations');
  const executedNames = new Set(executed.map((row: any) => row.name));

  // Get pending migrations
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql') && !f.includes('_rollback'))
    .sort();

  const pending = files.filter(f => !executedNames.has(f));

  if (pending.length === 0) {
    console.log('✓ No pending migrations');
    await db.close();
    return;
  }

  console.log(`Found ${pending.length} pending migration(s):`);
  
  for (const file of pending) {
    console.log(`  - ${file}`);
  }
  console.log('');

  // Execute migrations
  for (const file of pending) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    
    try {
      await db.execute(sql);
      await db.execute(
        'INSERT INTO _schemagen_migrations (name) VALUES (?)',
        [file]
      );
      console.log(`✓ Executed: ${file}`);
    } catch (error: any) {
      console.error(`✗ Failed: ${file}`);
      console.error(`  Error: ${error.message}`);
      await db.close();
      process.exit(1);
    }
  }

  console.log('\n✓ All migrations completed');
  await db.close();
}
