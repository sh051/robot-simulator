import * as THREE from 'three';
import { toRadians } from '../utils/math.js';
import { RobotView } from './robotView.js';

export class RectangleRobotView extends RobotView {
    constructor() {
        const object = new THREE.Mesh(
            new THREE.BoxGeometry(1, 0.2, 2),
            new THREE.MeshStandardMaterial({ color: 0x00ff88 })
        );

        super(object);
    }

    sync(robot) {
        this.object.position.set(robot.x, 0.1, robot.z);
        this.object.rotation.y = toRadians(robot.heading);
    }
}
