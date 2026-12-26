import { parse } from './parser.js';

export class CompileError extends Error {
    constructor(message, line, column) {
        super(`${message} at line ${line}, column ${column}.`);
        this.name = 'CompileError';
        this.line = line;
        this.column = column;
    }
}

const MAX_REPEAT_COUNT = 1000;
const MAX_INSTRUCTIONS = 10000;

export function compile(source) {
    const ast = parse(source);
    const instructions = [];

    function error(message, node) {
        throw new CompileError(message, node.line, node.column);
    }

    function validateNonNegative(value, description, node) {
        if (!Number.isFinite(value) || value < 0) {
            error(`${description} must be zero or a positive number.`, node);
        }
    }

    function appendInstruction(instruction) {
        instructions.push(instruction);
        if (instructions.length > MAX_INSTRUCTIONS) {
            error(
                `Program exceeds the limit of ${MAX_INSTRUCTIONS} instructions.`,
                instruction
            );
        }
    }

    function compileNode(node) {
        if (node.type === 'forward' || node.type === 'backward') {
            validateNonNegative(node.distance, node.type === 'forward'
                ? 'FORWARD distance'
                : 'BACKWARD distance', node);
            appendInstruction({ ...node });
            return;
        }

        if (node.type === 'turn') {
            validateNonNegative(node.degrees, 'TURN degrees', node);
            appendInstruction({ ...node });
            return;
        }

        if (node.type === 'wait') {
            validateNonNegative(node.seconds, 'WAIT seconds', node);
            appendInstruction({ ...node });
            return;
        }

        if (node.type === 'home') {
            appendInstruction({ ...node });
            return;
        }

        if (node.type === 'repeat') {
            if (!Number.isInteger(node.count) || node.count < 1) {
                error('REPEAT count must be a positive integer.', node);
            }
            if (node.count > MAX_REPEAT_COUNT) {
                error(`REPEAT count cannot exceed ${MAX_REPEAT_COUNT}.`, node);
            }

            for (let iteration = 0; iteration < node.count; iteration++) {
                for (const child of node.body) {
                    compileNode(child);
                }
            }
        }
    }

    for (const node of ast.body) {
        compileNode(node);
    }

    return instructions;
}
