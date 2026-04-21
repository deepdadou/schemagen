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
exports.rollbackCommand = rollbackCommand;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const connection_1 = require("../dialects/connection");
async function rollbackCommand(options) {
    const dialect = options.dialect.toLowerCase();
    const migrationsDir = path.resolve(process.cwd(), 'migrations');
    if (!fs.existsSync(migrationsDir)) {
        console.error('Error: Migrations directory not found');
        process.exit(1);
    }
    const db = await (0, connection_1.getDatabase)(dialect, options.conn);
    // Get last executed migration
    const result = await db.query('SELECT name FROM _schemagen_migrations ORDER BY id DESC LIMIT 1');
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
    }
    catch (error) {
        console.error(`✗ Rollback failed: ${error.message}`);
        await db.close();
        process.exit(1);
    }
    await db.close();
}
