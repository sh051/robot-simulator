export const TOKEN_TYPES = Object.freeze({
    KEYWORD: 'KEYWORD',
    IDENTIFIER: 'IDENTIFIER',
    NUMBER: 'NUMBER',
    LEFT_BRACE: 'LEFT_BRACE',
    RIGHT_BRACE: 'RIGHT_BRACE',
    EOF: 'EOF'
});

export class LexerError extends Error {
    constructor(message, line, column) {
        super(`${message} at line ${line}, column ${column}.`);
        this.name = 'LexerError';
        this.line = line;
        this.column = column;
    }
}

function isWhitespace(character) {
    return typeof character === 'string' && /\s/.test(character);
}

function isDigit(character) {
    return typeof character === 'string' && character >= '0' && character <= '9';
}

function isIdentifierStart(character) {
    return typeof character === 'string' && /[A-Za-z_]/.test(character);
}

function isIdentifierPart(character) {
    return typeof character === 'string' && /[A-Za-z0-9_]/.test(character);
}

export function lex(source) {
    if (typeof source !== 'string') {
        throw new TypeError('Source must be a string.');
    }

    const keywords = new Set([
        'FORWARD',
        'BACKWARD',
        'TURN',
        'LEFT',
        'RIGHT',
        'WAIT',
        'REPEAT',
        'HOME'
    ]);
    const tokens = [];
    let index = 0;
    let line = 1;
    let column = 1;

    function advance() {
        const character = source[index++];
        if (character === '\n') {
            line++;
            column = 1;
        } else {
            column++;
        }
        return character;
    }

    function peek(offset = 0) {
        return source[index + offset];
    }

    while (index < source.length) {
        const character = peek();

        if (isWhitespace(character)) {
            advance();
            continue;
        }

        if (character === '/' && peek(1) === '/') {
            while (index < source.length && peek() !== '\n') {
                advance();
            }
            continue;
        }

        if (character === '#') {
            while (index < source.length && peek() !== '\n') {
                advance();
            }
            continue;
        }

        const tokenLine = line;
        const tokenColumn = column;

        if (character === '{') {
            advance();
            tokens.push({
                type: TOKEN_TYPES.LEFT_BRACE,
                lexeme: '{',
                value: '{',
                line: tokenLine,
                column: tokenColumn
            });
            continue;
        }

        if (character === '}') {
            advance();
            tokens.push({
                type: TOKEN_TYPES.RIGHT_BRACE,
                lexeme: '}',
                value: '}',
                line: tokenLine,
                column: tokenColumn
            });
            continue;
        }

        if (isDigit(character) || (character === '-' && isDigit(peek(1)))) {
            let lexeme = '';
            let decimalPointCount = 0;

            if (character === '-') {
                lexeme += advance();
            }

            while (isDigit(peek())) {
                lexeme += advance();
            }

            if (peek() === '.') {
                lexeme += advance();
                decimalPointCount++;

                while (isDigit(peek())) {
                    lexeme += advance();
                }
            }

            if (decimalPointCount > 1) {
                throw new LexerError('Invalid number', tokenLine, tokenColumn);
            }

            if (peek() === '.') {
                throw new LexerError('Invalid number', tokenLine, tokenColumn);
            }

            const isIdentifierStartAfterNumber = isIdentifierStart(peek());
            if (isIdentifierStartAfterNumber) {
                throw new LexerError('Invalid number', tokenLine, tokenColumn);
            }

            tokens.push({
                type: TOKEN_TYPES.NUMBER,
                lexeme,
                value: Number(lexeme),
                line: tokenLine,
                column: tokenColumn
            });
            continue;
        }

        if (isIdentifierStart(character)) {
            let lexeme = '';
            while (isIdentifierPart(peek())) {
                lexeme += advance();
            }

            const upperValue = lexeme.toUpperCase();
            tokens.push({
                type: keywords.has(upperValue)
                    ? TOKEN_TYPES.KEYWORD
                    : TOKEN_TYPES.IDENTIFIER,
                lexeme,
                value: upperValue,
                line: tokenLine,
                column: tokenColumn
            });
            continue;
        }

        throw new LexerError(`Unexpected character "${character}"`, tokenLine, tokenColumn);
    }

    tokens.push({
        type: TOKEN_TYPES.EOF,
        lexeme: '',
        value: null,
        line,
        column
    });

    return tokens;
}
