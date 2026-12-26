import assert from 'node:assert/strict';
import { LexerError, lex, TOKEN_TYPES } from './lexer.js';

const tokens = lex(`
// Move in a square
FORWARD 2.5
turn right 90
REPEAT 4 {
    backward 1
}
# Finished
HOME
`);

assert.deepEqual(
    tokens.map((token) => [token.type, token.value]),
    [
        [TOKEN_TYPES.KEYWORD, 'FORWARD'],
        [TOKEN_TYPES.NUMBER, 2.5],
        [TOKEN_TYPES.KEYWORD, 'TURN'],
        [TOKEN_TYPES.KEYWORD, 'RIGHT'],
        [TOKEN_TYPES.NUMBER, 90],
        [TOKEN_TYPES.KEYWORD, 'REPEAT'],
        [TOKEN_TYPES.NUMBER, 4],
        [TOKEN_TYPES.LEFT_BRACE, '{'],
        [TOKEN_TYPES.KEYWORD, 'BACKWARD'],
        [TOKEN_TYPES.NUMBER, 1],
        [TOKEN_TYPES.RIGHT_BRACE, '}'],
        [TOKEN_TYPES.KEYWORD, 'HOME'],
        [TOKEN_TYPES.EOF, null]
    ]
);

assert.equal(tokens[0].line, 3);
assert.equal(tokens[0].column, 1);

const identifierTokens = lex('SPIN LEFT');
assert.equal(identifierTokens[0].type, TOKEN_TYPES.IDENTIFIER);
assert.equal(identifierTokens[0].value, 'SPIN');

assert.throws(
    () => lex('FORWARD @ 2'),
    (error) => error instanceof LexerError
        && error.line === 1
        && error.column === 9
);

assert.throws(
    () => lex('FORWARD 12abc'),
    (error) => error instanceof LexerError
        && error.message.includes('Invalid number')
);

assert.throws(() => lex(null), /Source must be a string/);

console.log('Lexer tests passed.');
