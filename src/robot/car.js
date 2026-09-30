import { toRadians } from '../utils/math.js'

export function createCar(){
    //object can be robot idk where to put it though
    return {x:0, z:0, heading:0};
    //angle only in degrees
}

export function moveForward(car, distance){
    const rad = toRadians(car.heading);
    car.x += distance * Math.sin(rad)
    car.z += distance * Math.cos(rad)
}

export function turn(car, degrees){
    car.heading += degrees;
}