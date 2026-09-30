import { createScene } from './render/first.js';
import { createCar, moveForward, turn } from './robot/car.js'
import { toRadians } from './utils/math.js'

const { scene, camera, renderer, box } = createScene();
const c = createCar();

function syncBox(car){
    box.position.x = car.x;
    box.position.z = car.z;
    box.rotation.y = toRadians(car.heading);
}

//turn(c, 90)
moveForward(c, 2);
syncBox(c);