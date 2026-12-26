import { createRobot, moveForward, turnLeft } from './robot.js'

function check(name, condition){
    console.log(condition ? "PASS" : "FAIL", name);
}

function approxEqual(a, b, tolerance=1e-9){
    return Math.abs(a - b) < tolerance;
}

const car = createRobot();
for (let i = 0; i < 4; i ++){
    moveForward(car, 2);
    turnLeft(car, 90);
}

check("return to origin", approxEqual(car.x, 0) && approxEqual(car.z, 0));
check("end at heading 0", approxEqual(car.heading, 0));