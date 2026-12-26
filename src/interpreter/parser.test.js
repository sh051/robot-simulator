import assert from 'node:assert/strict';
import { parse, ParseError } from './parser.js';
import { compile, CompileError } from './compiler.js';

const ast = parse(`
FORWARD 2
TURN RIGHT 90
REPEAT 2 {
    BACKWARD 1
    WAIT 0.5
}
HOME
`);

assert.equal(ast.type, 'program');
assert.deepEqual(
    ast.body.map((node) => node.type),
    ['forward', 'turn', 'repeat', 'home']
);
assert.equal(ast.body[2].count, 2);
assert.deepEqual(
    ast.body[2].body.map((node) => node.type),
    ['backward', 'wait']
);

const instructions = compile(`
FORWARD 2
REPEAT 2 {
    TURN LEFT 90
    HOME
}
`);

assert.deepEqual(
    instructions.map((instruction) => instruction.type),
    ['forward', 'turn', 'home', 'turn', 'home']
);

assert.throws(
    () => parse('FORWARD abc'),
    (error) => error instanceof ParseError
        && error.message.includes('FORWARD expects a number')
);

assert.throws(
    () => parse('TURN UP 90'),
    (error) => error instanceof ParseError
        && error.message.includes('Expected LEFT or RIGHT')
);

assert.throws(
    () => parse('REPEAT 3 {\nFORWARD 1'),
    (error) => error instanceof ParseError
        && error.message.includes('Missing closing brace')
);

assert.throws(
    () => parse('SPIN 90'),
    (error) => error instanceof ParseError
        && error.message.includes('Unknown command "SPIN"')
);

assert.throws(
    () => compile('FORWARD -1'),
    (error) => error instanceof CompileError
        && error.message.includes('FORWARD distance must be zero or a positive number')
);

assert.throws(
    () => compile('REPEAT 1.5 { HOME }'),
    (error) => error instanceof CompileError
        && error.message.includes('REPEAT count must be a positive integer')
);

console.log('Parser and compiler tests passed.');
