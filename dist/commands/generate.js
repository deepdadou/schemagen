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
exports.generateCommand = generateCommand;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
async function generateCommand(file, options) {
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
    let schema;
    const ext = path.extname(file).toLowerCase();
    if (ext === '.json') {
        schema = JSON.parse(schemaContent);
    }
    else if (ext === '.ts') {
        // For TypeScript, we'll do basic extraction
        // In a real implementation, you'd use ts-morph or TypeScript compiler
        console.log('Note: TypeScript support is basic. Using JSON schema is recommended.');
        try {
            schema = JSON.parse(schemaContent);
        }
        catch {
            console.error('Error: Could not parse schema file. Use JSON format.');
            process.exit(1);
        }
    }
    else {
        console.error('Error: Unsupported file format. Use .json or .ts');
        process.exit(1);
    }
    // Generate migration SQL
    let dialectInstance;
    if (dialect === 'postgres') {
        const { PostgresDialect } = await Promise.resolve().then(() => __importStar(require('../dialects/postgres')));
        dialectInstance = new PostgresDialect();
    }
    else if (dialect === 'mysql') {
        const { MysqlDialect } = await Promise.resolve().then(() => __importStar(require('../dialects/mysql')));
        dialectInstance = new MysqlDialect();
    }
    else if (dialect === 'sqlite') {
        const { SqliteDialect } = await Promise.resolve().then(() => __importStar(require('../dialects/sqlite')));
        dialectInstance = new SqliteDialect();
    }
    else {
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
