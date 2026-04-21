interface GenerateOptions {
    dialect: string;
    output: string;
}
export declare function generateCommand(file: string, options: GenerateOptions): Promise<void>;
export {};
