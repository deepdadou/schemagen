import * as fs from 'fs';
import * as path from 'path';
import { getDatabase } from '../dialects/connection';

interface RollbackOptions {
  dialect: string;
  conn?: string;
}

export async function rollbackCommand(options: RollbackOptions): Promise<void> {
  const dialect = options.dialect.toLowerCase();
  const migrationsDir = path.resolve(process.cwd(), 'migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    console.error('Error: Migrations directory not found');
    process.exit(1);
  }

  const db = await getDatabase(dialect, options.conn);

  // Get last executed migration
  const result = await db.query(
    'SELECT name FROM _schemagen_migrations ORDER BY id DESC LIMIT 1'
  );

  if (result.length === 0) {
    console.log('No migrations to rollback');
    await db.close();
    return;
  }

  const lastMigration = result[0].name;
  console.log(`Rolling back: ${lastMigration}`);

  // Find corresponding rollback file
  const rollbackFile = lastMigration.replace('.sql', '_rollback.sql');
  const rollbackPath = path.join(migrationsDir, rollbackFile);

  if (!fs.existsSync(rollbackPath)) {
    console.error(`Error: Rollback file not found: ${rollbackFile}`);
    console.log('Manual rollback required');
    await db.close();
    process.exit(1);
  }

  const sql = fs.readFileSync(rollbackPath, 'utf-8');

  try {
    await db.execute(sql);
    await db.execute('DELETE FROM _schemagen_migrations WHERE name = ?', [lastMigration]);
    console.log(`✓ Rolled back: ${lastMigration}`);
  } catch (error: any) {
    console.error(`✗ Rollback failed: ${error.message}`);
    await db.close();
    process.exit(1);
  }

  await db.close();
}
