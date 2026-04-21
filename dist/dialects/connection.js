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
exports.getDatabase = getDatabase;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
// PostgreSQL implementation
class PostgresDB {
    async query(sql, params) {
        const result = await this.client.query(sql, params);
        return result.rows;
    }
    async execute(sql, params) {
        await this.client.query(sql, params);
    }
    async close() {
        await this.client.end();
    }
    setClient(client) {
        this.client = client;
    }
}
// MySQL implementation
class MysqlDB {
    async query(sql, params) {
        const [rows] = await this.pool.execute(sql, params);
        return rows;
    }
    async execute(sql, params) {
        await this.pool.execute(sql, params);
    }
    async close() {
        await this.pool.end();
    }
    setPool(pool) {
        this.pool = pool;
    }
}
// SQLite implementation
class SqliteDB {
    async query(sql, params) {
        const stmt = this.db.prepare(sql);
        if (params) {
            return stmt.all(...params);
        }
        return stmt.all();
    }
    async execute(sql, params) {
        if (params) {
            const stmt = this.db.prepare(sql);
            stmt.run(...params);
        }
        else {
            this.db.exec(sql);
        }
    }
    async close() {
        this.db.close();
    }
    setDb(db) {
        this.db = db;
    }
}
function loadConfig() {
    const configPath = path.resolve(process.cwd(), '.schemagen', 'config.json');
    if (fs.existsSync(configPath)) {
        return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    }
    return null;
}
async function getDatabase(dialect, conn) {
    let config = null;
    // Try to load from .schemagen/config.json
    config = loadConfig();
    // If conn is provided as a file path, load from there
    if (conn && fs.existsSync(path.resolve(conn))) {
        config = JSON.parse(fs.readFileSync(path.resolve(conn), 'utf-8'));
    }
    if (dialect === 'postgres') {
        const { Pool } = require('pg');
        const pool = new Pool({
            host: config?.connection?.host || 'localhost',
            port: config?.connection?.port || 5432,
            database: config?.connection?.database || 'postgres',
            user: config?.connection?.user || 'postgres',
            password: config?.connection?.password || '',
        });
        const db = new PostgresDB();
        db.setClient(pool);
        return db;
    }
    if (dialect === 'mysql') {
        const mysql = require('mysql2/promise');
        const pool = mysql.createPool({
            host: config?.connection?.host || 'localhost',
            port: config?.connection?.port || 3306,
            database: config?.connection?.database || 'mysql',
            user: config?.connection?.user || 'root',
            password: config?.connection?.password || '',
            waitForConnections: true,
            connectionLimit: 10,
        });
        const db = new MysqlDB();
        db.setPool(pool);
        return db;
    }
    if (dialect === 'sqlite') {
        const Database = require('better-sqlite3');
        const dbPath = config?.connection?.database || './database.db';
        const db = new SqliteDB();
        db.setDb(new Database(dbPath));
        return db;
    }
    throw new Error(`Unsupported dialect: ${dialect}`);
}
