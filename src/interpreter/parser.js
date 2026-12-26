import { lex, TOKEN_TYPES } from './lexer.js';

export class ParseError extends Error {
    constructor(message, line, column) {
        super(`${message} at line ${line}, column ${column}.`);
        this.name = 'ParseError';
        this.line = line;
        this.column = column;
    }
}

export function parse(source) {
    return parseTokens(lex(source));
}

export function parseTokens(tokens) {
    let index = 0;

    function current() {
        return tokens[index];
    }

    function peek(offset = 1) {
        return tokens[index + offset];
    }

    function advance() {
        return tokens[index++];
    }

    function isKeyword(value) {
        const token = current();
        return token.type === TOKEN_TYPES.KEYWORD && token.value === value;
    }

    function error(message, token = current()) {
        throw new ParseError(message, token.line, token.column);
    }

    function consumeKeyword(value) {
        if (!isKeyword(value)) {
            error(`Expected ${value}.`);
        }
        return advance();
    }

    function consumeNumber(description) {
        const token = current();
        if (!token || token.type !== TOKEN_TYPES.NUMBER) {
            error(`${description} expects a number.`);
        }
        advance();
        return token.value;
    }

    function parseBlock() {
        consumeKeyword('REPEAT');
        const repeatToken = tokens[index - 1];
        const count = consumeNumber('REPEAT');

        if (current().type !== TOKEN_TYPES.LEFT_BRACE) {
            error('Expected { after REPEAT count.');
        }
        advance();

        const body = parseStatements(true);
        return {
            type: 'repeat',
            count,
            body,
            line: repeatToken.line,
            column: repeatToken.column
        };
    }

    function parseInstruction() {
        const token = current();

        if (token.type !== TOKEN_TYPES.KEYWORD) {
            if (token.type === TOKEN_TYPES.RIGHT_BRACE) {
                error('Unexpected closing brace.');
            }
            if (token.type === TOKEN_TYPES.IDENTIFIER) {
                error(`Unknown command "${token.lexeme}".`, token);
            }
            error('Expected a command.');
        }

        if (isKeyword('FORWARD')) {
            const command = advance();
            return {
                type: 'forward',
                distance: consumeNumber('FORWARD'),
                line: command.line,
                column: command.column
            };
        }

        if (isKeyword('BACKWARD')) {
            const command = advance();
            return {
                type: 'backward',
                distance: consumeNumber('BACKWARD'),
                line: command.line,
                column: command.column
            };
        }

        if (isKeyword('TURN')) {
            const command = advance();
            const direction = current();

            if (!direction || direction.type !== TOKEN_TYPES.KEYWORD
                || (direction.value !== 'LEFT' && direction.value !== 'RIGHT')) {
                error('Expected LEFT or RIGHT after TURN.', direction);
            }

            advance();
            return {
                type: 'turn',
                direction: direction.value.toLowerCase(),
                degrees: consumeNumber('TURN'),
                line: command.line,
                column: command.column
            };
        }

        if (isKeyword('WAIT')) {
            const command = advance();
            return {
                type: 'wait',
                seconds: consumeNumber('WAIT'),
                line: command.line,
                column: command.column
            };
        }

        if (isKeyword('HOME')) {
            const command = advance();
            return {
                type: 'home',
                line: command.line,
                column: command.column
            };
        }

        if (isKeyword('REPEAT')) {
            return parseBlock();
        }

        error(`Unknown command "${token.lexeme}".`, token);
    }

    function parseStatements(inBlock = false) {
        const statements = [];

        while (current().type !== TOKEN_TYPES.EOF) {
            if (current().type === TOKEN_TYPES.RIGHT_BRACE) {
                if (inBlock) {
                    advance();
                    return statements;
                }
                error('Unexpected closing brace.');
            }

            statements.push(parseInstruction());
        }

        if (inBlock) {
            error('Missing closing brace.');
        }

        return statements;
    }

    if (!Array.isArray(tokens) || tokens.length === 0) {
        throw new TypeError('Tokens must be a non-empty array.');
    }

    return {
        type: 'program',
        body: parseStatements(false)
    };
}
