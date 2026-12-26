import assert from 'node:assert/strict';
import {
    createRobot,
    moveBackward,
    moveForward,
    normalizeHeading,
    resetRobot,
    turnLeft,
    turnRight
} from './robot.js';

const nearlyEqual = (actual, expected, tolerance = 1e-9) => {
    assert.ok(
        Math.abs(actual - expected) < tolerance,
        `Expected ${actual} to be within ${tolerance} of ${expected}.`
    );
};

const robot = createRobot();
assert.deepEqual(
    { x: robot.x, z: robot.z, heading: robot.heading },
    { x: 0, z: 0, heading: 0 }
);

moveForward(robot, 2);
nearlyEqual(robot.z, 2);

turnLeft(robot, 90);
nearlyEqual(robot.heading, 90);

moveForward(robot, 2);
nearlyEqual(robot.x, 2);
nearlyEqual(robot.z, 2);

turnRight(robot, 90);
nearlyEqual(robot.heading, 0);

moveBackward(robot, 1);
nearlyEqual(robot.z, 1);

assert.equal(normalizeHeading(450), 90);
assert.equal(normalizeHeading(-90), 270);

const customRobot = createRobot({ x: 3, z: -4, heading: 450 });
assert.deepEqual(
    { x: customRobot.x, z: customRobot.z, heading: customRobot.heading },
    { x: 3, z: -4, heading: 90 }
);

moveForward(customRobot, 2);
turnRight(customRobot, 45);
resetRobot(customRobot);
assert.deepEqual(
    { x: customRobot.x, z: customRobot.z, heading: customRobot.heading },
    { x: 3, z: -4, heading: 90 }
);

assert.throws(() => createRobot({ x: Number.NaN }), /x must be a finite number/);
assert.throws(() => moveForward(robot, Number.POSITIVE_INFINITY), /Distance must be a finite number/);

console.log('Robot movement tests passed.');
