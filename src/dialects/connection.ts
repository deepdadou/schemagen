import * as fs from 'fs';
import * as path from 'path';

export interface Database {
  query(sql: string, params?: any[]): Promise<any[]>;
  execute(sql: string, params?: any[]): Promise<void>;
  close(): Promise<void>;
}

// PostgreSQL implementation
class PostgresDB implements Database {
  private client: any;

  async query(sql: string, params?: any[]): Promise<any[]> {
    const result = await this.client.query(sql, params);
    return result.rows;
  }

  async execute(sql: string, params?: any[]): Promise<void> {
    await this.client.query(sql, params);
  }

  async close(): Promise<void> {
    await this.client.end();
  }

  setClient(client: any) {
    this.client = client;
  }
}

// MySQL implementation
class MysqlDB implements Database {
  private pool: any;

  async query(sql: string, params?: any[]): Promise<any[]> {
    const [rows] = await this.pool.execute(sql, params);
    return rows;
  }

  async execute(sql: string, params?: any[]): Promise<void> {
    await this.pool.execute(sql, params);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  setPool(pool: any) {
    this.pool = pool;
  }
}

// SQLite implementation
class SqliteDB implements Database {
  private db: any;

  async query(sql: string, params?: any[]): Promise<any[]> {
    const stmt = this.db.prepare(sql);
    if (params) {
      return stmt.all(...params);
    }
    return stmt.all();
  }

  async execute(sql: string, params?: any[]): Promise<void> {
    if (params) {
      const stmt = this.db.prepare(sql);
      stmt.run(...params);
    } else {
      this.db.exec(sql);
    }
  }

  async close(): Promise<void> {
    this.db.close();
  }

  setDb(db: any) {
    this.db = db;
  }
}

function loadConfig(): any {
  const configPath = path.resolve(process.cwd(), '.schemagen', 'config.json');
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  }
  return null;
}

export async function getDatabase(dialect: string, conn?: string): Promise<Database> {
  let config: any = null;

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
