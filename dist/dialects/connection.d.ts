export interface Database {
    query(sql: string, params?: any[]): Promise<any[]>;
    execute(sql: string, params?: any[]): Promise<void>;
    close(): Promise<void>;
}
export declare function getDatabase(dialect: string, conn?: string): Promise<Database>;
