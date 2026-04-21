import { Schema, ColumnDef } from '../dialects/dialect';
export declare function generateSchema(schema: Schema, dialect: string): string;
export declare function validateSchema(schema: any): schema is Schema;
export declare function inferColumnType(value: any): ColumnDef;
export declare function schemaFromJSON(sampleData: any): Schema;
