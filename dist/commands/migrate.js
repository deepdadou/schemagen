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
exports.migrateCommand = migrateCommand;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const connection_1 = require("../dialects/connection");
async function migrateCommand(options) {
    const dialect = options.dialect.toLowerCase();
    const migrationsDir = path.resolve(process.cwd(), 'migrations');
    if (!fs.existsSync(migrationsDir)) {
        console.error('Error: Migrations directory not found');
        console.log('Run "schemagen init" first or specify --output');
        process.exit(1);
    }
    // Get database connection
    const db = await (0, connection_1.getDatabase)(dialect, options.conn);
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
    const executedNames = new Set(executed.map((row) => row.name));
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
            await db.execute('INSERT INTO _schemagen_migrations (name) VALUES (?)', [file]);
            console.log(`✓ Executed: ${file}`);
        }
        catch (error) {
            console.error(`✗ Failed: ${file}`);
            console.error(`  Error: ${error.message}`);
            await db.close();
            process.exit(1);
        }
    }
    console.log('\n✓ All migrations completed');
    await db.close();
}
