export const DEFAULT_ROBOT_STATE = Object.freeze({
    x: 0,
    z: 0,
    heading: 0
});

function assertFiniteNumber(value, name) {
    if (!Number.isFinite(value)) {
        throw new TypeError(`${name} must be a finite number.`);
    }
}

export function normalizeHeading(degrees) {
    assertFiniteNumber(degrees, 'Heading');
    return ((degrees % 360) + 360) % 360;
}

export function createRobot({
    x = DEFAULT_ROBOT_STATE.x,
    z = DEFAULT_ROBOT_STATE.z,
    heading = DEFAULT_ROBOT_STATE.heading
} = {}) {
    assertFiniteNumber(x, 'x');
    assertFiniteNumber(z, 'z');
    assertFiniteNumber(heading, 'Heading');

    return {
        x,
        z,
        heading: normalizeHeading(heading),
        initialState: Object.freeze({ x, z, heading: normalizeHeading(heading) })
    };
}

export function moveForward(robot, distance) {
    assertFiniteNumber(distance, 'Distance');

    const radians = robot.heading * Math.PI / 180;
    robot.x += distance * Math.sin(radians);
    robot.z += distance * Math.cos(radians);
}

export function moveBackward(robot, distance) {
    moveForward(robot, -distance);
}

export function turnLeft(robot, degrees) {
    assertFiniteNumber(degrees, 'Degrees');
    robot.heading = normalizeHeading(robot.heading + degrees);
}

export function turnRight(robot, degrees) {
    turnLeft(robot, -degrees);
}

export function resetRobot(robot) {
    robot.x = robot.initialState.x;
    robot.z = robot.initialState.z;
    robot.heading = robot.initialState.heading;
}
