interface RollbackOptions {
    dialect: string;
    conn?: string;
}
export declare function rollbackCommand(options: RollbackOptions): Promise<void>;
export {};
