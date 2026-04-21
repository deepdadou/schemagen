export interface Dialect {
    generateMigration(schema: any): string;
    generateRollback(schema: any): string;
}
export interface ColumnDef {
    type: string;
    length?: number;
    primaryKey?: boolean;
    unique?: boolean;
    notNull?: boolean;
    default?: string;
    references?: {
        table: string;
        column: string;
        onDelete?: string;
    };
    autoIncrement?: boolean;
}
export interface TableSchema {
    [column: string]: ColumnDef;
}
export interface Schema {
    [table: string]: TableSchema;
}
