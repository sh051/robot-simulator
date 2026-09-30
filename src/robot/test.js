import { createCar, moveForward, turn } from './car.js'

function check(name, condition){
    console.log(condition ? "PASS" : "FAIL", name);
}

function approxEqual(a, b, tolerance=1e-9){
    return Math.abs(a - b) < tolerance;
}

const car = createCar();
for (let i = 0; i < 4; i ++){
    moveForward(car, 2);
    turn(car, 90);
}

check("return to origin", approxEqual(car.x, 0) && approxEqual(car.z, 0));
check("end at heading 360", approxEqual(car.heading, 360));