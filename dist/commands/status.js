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
exports.statusCommand = statusCommand;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const connection_1 = require("../dialects/connection");
async function statusCommand(options) {
    const dialect = options.dialect.toLowerCase();
    const migrationsDir = path.resolve(process.cwd(), 'migrations');
    console.log(`Database Migration Status (${dialect})`);
    console.log('='.repeat(50));
    if (!fs.existsSync(migrationsDir)) {
        console.log('Migrations directory not found');
        return;
    }
    const db = await (0, connection_1.getDatabase)(dialect, options.conn);
    // Check if migrations table exists
    try {
        await db.query('SELECT 1 FROM _schemagen_migrations LIMIT 1');
    }
    catch {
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
    const executedMap = new Map(executed.map((row) => [row.name, row.executed_at]));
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
        }
        else {
            console.log(`○ ${file} (pending)`);
        }
    }
    await db.close();
}
