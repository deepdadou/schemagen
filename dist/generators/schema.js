"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSchema = generateSchema;
exports.validateSchema = validateSchema;
exports.inferColumnType = inferColumnType;
exports.schemaFromJSON = schemaFromJSON;
function generateSchema(schema, dialect) {
    // This is a placeholder - actual generation is done in dialects
    // Kept for future extensibility
    return '';
}
function validateSchema(schema) {
    if (typeof schema !== 'object' || schema === null) {
        return false;
    }
    for (const [tableName, columns] of Object.entries(schema)) {
        if (typeof columns !== 'object' || columns === null) {
            return false;
        }
        for (const [colName, colDef] of Object.entries(columns)) {
            if (typeof colDef !== 'object' || !colDef.type) {
                return false;
            }
        }
    }
    return true;
}
function inferColumnType(value) {
    const type = typeof value;
    if (value === null) {
        return { type: 'text' };
    }
    if (type === 'number') {
        if (Number.isInteger(value)) {
            return { type: 'integer' };
        }
        return { type: 'float' };
    }
    if (type === 'boolean') {
        return { type: 'boolean' };
    }
    if (type === 'object') {
        if (value instanceof Date) {
            return { type: 'timestamp' };
        }
        return { type: 'json' };
    }
    if (type === 'string') {
        // Try to detect UUID
        if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
            return { type: 'uuid' };
        }
        // Try to detect email
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            return { type: 'varchar', length: 255 };
        }
        // Try to detect date
        if (!isNaN(Date.parse(value))) {
            return { type: 'timestamp' };
        }
        // Default to varchar
        return { type: 'varchar', length: Math.min(value.length, 1000) };
    }
    return { type: 'text' };
}
function schemaFromJSON(sampleData) {
    const schema = {};
    if (Array.isArray(sampleData) && sampleData.length > 0) {
        // Assume it's a list of objects
        const firstItem = sampleData[0];
        if (typeof firstItem === 'object' && firstItem !== null) {
            const tableName = 'items';
            schema[tableName] = {};
            for (const [key, value] of Object.entries(firstItem)) {
                schema[tableName][key] = inferColumnType(value);
            }
        }
    }
    else if (typeof sampleData === 'object' && sampleData !== null) {
        // Single object
        const tableName = 'data';
        schema[tableName] = {};
        for (const [key, value] of Object.entries(sampleData)) {
            schema[tableName][key] = inferColumnType(value);
        }
    }
    return schema;
}
