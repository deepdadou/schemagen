"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const init_1 = require("./commands/init");
const generate_1 = require("./commands/generate");
const migrate_1 = require("./commands/migrate");
const rollback_1 = require("./commands/rollback");
const status_1 = require("./commands/status");
const program = new commander_1.Command();
program
    .name('schemagen')
    .description('Database migration CLI - generate schemas from JSON/TypeScript')
    .version('1.0.0');
program
    .command('init')
    .description('Initialize a new migration project')
    .option('-n, --name <name>', 'Project name', 'my-project')
    .action(init_1.initCommand);
program
    .command('generate <file>')
    .description('Generate migration from JSON/TypeScript file')
    .option('-d, --dialect <dialect>', 'Database dialect (postgres, mysql, sqlite)', 'postgres')
    .option('-o, --output <dir>', 'Output directory for migrations', './migrations')
    .action(generate_1.generateCommand);
program
    .command('migrate')
    .description('Run pending migrations')
    .option('-d, --dialect <dialect>', 'Database dialect (postgres, mysql, sqlite)', 'postgres')
    .option('-c, --conn <connection>', 'Database connection string or config file')
    .action(migrate_1.migrateCommand);
program
    .command('rollback')
    .description('Rollback the last migration')
    .option('-d, --dialect <dialect>', 'Database dialect (postgres, mysql, sqlite)', 'postgres')
    .option('-c, --conn <connection>', 'Database connection string or config file')
    .action(rollback_1.rollbackCommand);
program
    .command('status')
    .description('Show migration status')
    .option('-d, --dialect <dialect>', 'Database dialect (postgres, mysql, sqlite)', 'postgres')
    .option('-c, --conn <connection>', 'Database connection string or config file')
    .action(status_1.statusCommand);
program.parse(process.argv);
