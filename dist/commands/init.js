"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.initCommand = initCommand;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
async function initCommand(options) {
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
    fs.writeFileSync(path.join(projectDir, '.schemagen', 'config.json'), JSON.stringify(config, null, 2));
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
    fs.writeFileSync(path.join(projectDir, 'schemas', 'example.json'), JSON.stringify(exampleSchema, null, 2));
    // Create .gitignore
    fs.writeFileSync(path.join(projectDir, '.gitignore'), 'node_modules/\ndist/\n.env\n*.log\n');
    // Create README
    fs.writeFileSync(path.join(projectDir, 'README.md'), `# ${projectName} - Database Migration Project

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
`);
    console.log(`\n✓ Project "${projectName}" created successfully!`);
    console.log(`\nNext steps:`);
    console.log(`  cd ${projectName}`);
    console.log(`  # Edit .schemagen/config.json with your DB credentials`);
    console.log(`  schemagen generate schemas/example.json`);
}
