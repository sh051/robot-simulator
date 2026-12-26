import assert from 'node:assert/strict';
import { compile } from '../interpreter/compiler.js';
import { createRobot } from '../robot/robot.js';
import { Executor } from './executor.js';

const nearlyEqual = (actual, expected, tolerance = 1e-9) => {
    assert.ok(
        Math.abs(actual - expected) < tolerance,
        `Expected ${actual} to be within ${tolerance} of ${expected}.`
    );
};

const robot = createRobot();
let completed = false;
let stateChanges = [];
const executor = new Executor(robot, {
    linearSpeed: 2,
    turnSpeed: 90,
    onComplete: () => { completed = true; },
    onStateChange: (status) => stateChanges.push(status)
});

executor.run(compile('FORWARD 2\nTURN RIGHT 90\nWAIT 1\nHOME'));
executor.update(0.5);
nearlyEqual(robot.z, 1);

executor.update(0.5);
nearlyEqual(robot.z, 2);

executor.update(0.5);
nearlyEqual(robot.heading, 315);

executor.update(0.5);
nearlyEqual(robot.heading, 270);

executor.update(0.5);
executor.update(0.5);
assert.deepEqual(
    { x: robot.x, z: robot.z, heading: robot.heading },
    { x: 0, z: 0, heading: 0 }
);
assert.equal(completed, true);
assert.equal(executor.status, 'completed');
assert.ok(stateChanges.includes('running'));
assert.ok(stateChanges.includes('completed'));

const pauseRobot = createRobot();
const pauseExecutor = new Executor(pauseRobot);
pauseExecutor.run(compile('FORWARD 4'));
pauseExecutor.update(0.5);
pauseExecutor.pause();
assert.equal(pauseExecutor.status, 'paused');
pauseExecutor.update(10);
nearlyEqual(pauseRobot.z, 1);
pauseExecutor.resume();
pauseExecutor.update(1.5);
nearlyEqual(pauseRobot.z, 4);
pauseExecutor.update(0);

const stopRobot = createRobot();
const stopExecutor = new Executor(stopRobot);
stopExecutor.run(compile('FORWARD 4'));
stopExecutor.update(0.5);
stopExecutor.stop();
assert.equal(stopExecutor.status, 'stopped');
const stoppedPosition = stopRobot.z;
stopExecutor.update(10);
nearlyEqual(stopRobot.z, stoppedPosition);

stopExecutor.reset();
assert.equal(stopExecutor.status, 'idle');
assert.deepEqual(
    { x: stopRobot.x, z: stopRobot.z, heading: stopRobot.heading },
    { x: 0, z: 0, heading: 0 }
);

assert.throws(
    () => new Executor(robot, { linearSpeed: 0 }),
    /linearSpeed must be a positive number/
);

executor.reset();
executor.run(compile('FORWARD 1'));
assert.throws(
    () => executor.update(-1),
    /deltaSeconds must be zero or a positive number/
);

console.log('Executor tests passed.');
