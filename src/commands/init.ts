import * as fs from 'fs';
import * as path from 'path';

interface InitOptions {
  name: string;
}

export async function initCommand(options: InitOptions): Promise<void> {
  const projectName = options.name;
  const projectDir = path.resolve(process.cwd(), projectName);

  if (fs.existsSync(projectDir)) {
    console.error(`Error: Directory "${projectName}" already exists`);
    process.exit(1);
  }

  console.log(`Initializing migration project: ${projectName}`);

  // Create project structure
  fs.mkdirSync(projectDir);
  fs.mkdirSync(path.join(projectDir, 'migrations'));
  fs.mkdirSync(path.join(projectDir, 'schemas'));
  fs.mkdirSync(path.join(projectDir, '.schemagen'));

  // Create config file
  const config = {
    dialect: 'postgres',
    migrationsDir: 'migrations',
    schemasDir: 'schemas',
    connection: {
      host: 'localhost',
      port: 5432,
      database: projectName,
      user: 'postgres',
      password: ''
    }
  };

  fs.writeFileSync(
    path.join(projectDir, '.schemagen', 'config.json'),
    JSON.stringify(config, null, 2)
  );

  // Create schema example
  const exampleSchema = {
    users: {
      id: { type: 'uuid', primaryKey: true },
      email: { type: 'varchar', length: 255, unique: true, notNull: true },
      name: { type: 'varchar', length: 255 },
      created_at: { type: 'timestamp', default: 'now()' }
    },
    posts: {
      id: { type: 'uuid', primaryKey: true },
      user_id: { type: 'uuid', references: { table: 'users', column: 'id' } },
      title: { type: 'varchar', length: 500, notNull: true },
      content: { type: 'text' },
      published: { type: 'boolean', default: false },
      created_at: { type: 'timestamp', default: 'now()' },
      updated_at: { type: 'timestamp', default: 'now()' }
    }
  };

  fs.writeFileSync(
    path.join(projectDir, 'schemas', 'example.json'),
    JSON.stringify(exampleSchema, null, 2)
  );

  // Create .gitignore
  fs.writeFileSync(
    path.join(projectDir, '.gitignore'),
    'node_modules/\ndist/\n.env\n*.log\n'
  );

  // Create README
  fs.writeFileSync(
    path.join(projectDir, 'README.md'),
    `# ${projectName} - Database Migration Project

## Quick Start

1. Edit \`.schemagen/config.json\` with your database connection
2. Add your schemas in the \`schemas/\` directory
3. Generate migrations: \`schemagen generate schemas/your-schema.json\`
4. Run migrations: \`schemagen migrate\`

## Commands

- \`schemagen init\` - Initialize project
- \`schemagen generate <file>\` - Generate migration from schema
- \`schemagen migrate\` - Run pending migrations
- \`schemagen rollback\` - Rollback last migration
- \`schemagen status\` - Show migration status
`
  );

  console.log(`\n✓ Project "${projectName}" created successfully!`);
  console.log(`\nNext steps:`);
  console.log(`  cd ${projectName}`);
  console.log(`  # Edit .schemagen/config.json with your DB credentials`);
  console.log(`  schemagen generate schemas/example.json`);
}
