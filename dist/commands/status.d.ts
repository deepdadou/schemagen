interface StatusOptions {
    dialect: string;
    conn?: string;
}
export declare function statusCommand(options: StatusOptions): Promise<void>;
export {};
