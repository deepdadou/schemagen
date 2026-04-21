import { Command } from 'commander';
import { initCommand } from './commands/init';
import { generateCommand } from './commands/generate';
import { migrateCommand } from './commands/migrate';
import { rollbackCommand } from './commands/rollback';
import { statusCommand } from './commands/status';

const program = new Command();

program
  .name('schemagen')
  .description('Database migration CLI - generate schemas from JSON/TypeScript')
  .version('1.0.0');

program
  .command('init')
  .description('Initialize a new migration project')
  .option('-n, --name <name>', 'Project name', 'my-project')
  .action(initCommand);

program
  .command('generate <file>')
  .description('Generate migration from JSON/TypeScript file')
  .option('-d, --dialect <dialect>', 'Database dialect (postgres, mysql, sqlite)', 'postgres')
  .option('-o, --output <dir>', 'Output directory for migrations', './migrations')
  .action(generateCommand);

program
  .command('migrate')
  .description('Run pending migrations')
  .option('-d, --dialect <dialect>', 'Database dialect (postgres, mysql, sqlite)', 'postgres')
  .option('-c, --conn <connection>', 'Database connection string or config file')
  .action(migrateCommand);

program
  .command('rollback')
  .description('Rollback the last migration')
  .option('-d, --dialect <dialect>', 'Database dialect (postgres, mysql, sqlite)', 'postgres')
  .option('-c, --conn <connection>', 'Database connection string or config file')
  .action(rollbackCommand);

program
  .command('status')
  .description('Show migration status')
  .option('-d, --dialect <dialect>', 'Database dialect (postgres, mysql, sqlite)', 'postgres')
  .option('-c, --conn <connection>', 'Database connection string or config file')
  .action(statusCommand);

program.parse(process.argv);
