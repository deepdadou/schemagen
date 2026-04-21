import { Dialect, Schema } from './dialect';
export declare class PostgresDialect implements Dialect {
    generateMigration(schema: Schema): string;
    generateRollback(schema: Schema): string;
    private generateCreateTable;
    private columnToSQL;
    private mapType;
}
