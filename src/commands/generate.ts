import * as fs from 'fs';
import * as path from 'path';
import { generateSchema } from '../generators/schema';
import { Dialect } from '../dialects/dialect';

interface GenerateOptions {
  dialect: string;
  output: string;
}

export async function generateCommand(file: string, options: GenerateOptions): Promise<void> {
  const filePath = path.resolve(process.cwd(), file);
  
  if (!fs.existsSync(filePath)) {
    console.error(`Error: File "${file}" not found`);
    process.exit(1);
  }

  const dialect = options.dialect.toLowerCase();
  if (!['postgres', 'mysql', 'sqlite'].includes(dialect)) {
    console.error(`Error: Unsupported dialect "${options.dialect}"`);
    console.log('Supported dialects: postgres, mysql, sqlite');
    process.exit(1);
  }

  console.log(`Generating migration for ${dialect}...`);

  // Read and parse schema file
  const schemaContent = fs.readFileSync(filePath, 'utf-8');
  let schema: any;

  const ext = path.extname(file).toLowerCase();
  if (ext === '.json') {
    schema = JSON.parse(schemaContent);
  } else if (ext === '.ts') {
    // For TypeScript, we'll do basic extraction
    // In a real implementation, you'd use ts-morph or TypeScript compiler
    console.log('Note: TypeScript support is basic. Using JSON schema is recommended.');
    try {
      schema = JSON.parse(schemaContent);
    } catch {
      console.error('Error: Could not parse schema file. Use JSON format.');
      process.exit(1);
    }
  } else {
    console.error('Error: Unsupported file format. Use .json or .ts');
    process.exit(1);
  }

  // Generate migration SQL
  let dialectInstance: Dialect;
  
  if (dialect === 'postgres') {
    const { PostgresDialect } = await import('../dialects/postgres');
    dialectInstance = new PostgresDialect();
  } else if (dialect === 'mysql') {
    const { MysqlDialect } = await import('../dialects/mysql');
    dialectInstance = new MysqlDialect();
  } else if (dialect === 'sqlite') {
    const { SqliteDialect } = await import('../dialects/sqlite');
    dialectInstance = new SqliteDialect();
  } else {
    throw new Error(`Unsupported dialect: ${dialect}`);
  }
  
  const migration = dialectInstance.generateMigration(schema);
  
  // Create migration file
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').split('.')[0];
  const schemaName = path.basename(file, path.extname(file));
  const migrationFileName = `${timestamp}_${schemaName}.sql`;
  const outputDir = path.resolve(process.cwd(), options.output);
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const migrationPath = path.join(outputDir, migrationFileName);
  fs.writeFileSync(migrationPath, migration);
  
  // Also generate rollback SQL if possible
  const rollback = dialectInstance.generateRollback(schema);
  const rollbackFileName = `${timestamp}_${schemaName}_rollback.sql`;
  const rollbackPath = path.join(outputDir, rollbackFileName);
  fs.writeFileSync(rollbackPath, rollback);

  console.log(`✓ Migration generated: ${migrationPath}`);
  console.log(`✓ Rollback generated: ${rollbackPath}`);
}
