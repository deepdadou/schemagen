interface MigrateOptions {
    dialect: string;
    conn?: string;
}
export declare function migrateCommand(options: MigrateOptions): Promise<void>;
export {};
