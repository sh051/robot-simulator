import {
    moveBackward,
    moveForward,
    resetRobot,
    turnLeft,
    turnRight
} from '../robot/robot.js';
import { LINEAR_SPEED, TURN_SPEED } from './sim.js';

export class Executor {
    constructor(robot, {
        linearSpeed = LINEAR_SPEED,
        turnSpeed = TURN_SPEED,
        onInstruction = () => {},
        onStateChange = () => {},
        onComplete = () => {},
        onPause = () => {},
        onResume = () => {},
        onStop = () => {}
    } = {}) {
        if (!Number.isFinite(linearSpeed) || linearSpeed <= 0) {
            throw new TypeError('linearSpeed must be a positive number.');
        }
        if (!Number.isFinite(turnSpeed) || turnSpeed <= 0) {
            throw new TypeError('turnSpeed must be a positive number.');
        }

        this.robot = robot;
        this.linearSpeed = linearSpeed;
        this.turnSpeed = turnSpeed;
        this.onInstruction = onInstruction;
        this.onStateChange = onStateChange;
        this.onComplete = onComplete;
        this.onPause = onPause;
        this.onResume = onResume;
        this.onStop = onStop;

        this.instructions = [];
        this.status = 'idle';
        this.currentIndex = -1;
        this.activeInstruction = null;
    }

    run(instructions) {
        if (!Array.isArray(instructions)) {
            throw new TypeError('Instructions must be an array.');
        }

        resetRobot(this.robot);
        this.instructions = instructions;
        this.currentIndex = -1;
        this.activeInstruction = null;
        this.status = instructions.length === 0 ? 'completed' : 'running';
        this.onStateChange(this.status);

        if (instructions.length === 0) {
            this.onComplete();
            return;
        }
    }

    update(deltaSeconds) {
        if (this.status !== 'running') {
            return;
        }
        if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) {
            throw new TypeError('deltaSeconds must be zero or a positive number.');
        }

        let remainingSeconds = deltaSeconds;

        while (remainingSeconds >= 0 && this.status === 'running') {
            if (!this.activeInstruction) {
                this.currentIndex++;

                if (this.currentIndex >= this.instructions.length) {
                    this.status = 'completed';
                    this.currentIndex = this.instructions.length - 1;
                    this.onStateChange(this.status);
                    this.onComplete();
                    break;
                }

                const instruction = this.instructions[this.currentIndex];
                this.activeInstruction = this.createActiveInstruction(instruction);
                this.onInstruction(instruction, this.currentIndex);

                if (this.activeInstruction.duration <= 0) {
                    this.applyInstructionProgress(this.activeInstruction, 1);
                    this.finishActiveInstruction();
                    continue;
                }
            }

            const active = this.activeInstruction;
            const frameSeconds = Math.min(remainingSeconds, active.remainingSeconds);
            active.remainingSeconds -= frameSeconds;
            remainingSeconds -= frameSeconds;
            const progress = active.duration === 0
                ? 1
                : 1 - (active.remainingSeconds / active.duration);

            this.applyInstructionProgress(active, progress);

            if (active.remainingSeconds <= 1e-9) {
                this.applyInstructionProgress(active, 1);
                this.finishActiveInstruction();
            } else {
                break;
            }
        }

        this.onStateChange(this.status);
    }

    createActiveInstruction(instruction) {
        if (instruction.type === 'forward') {
            return {
                instruction,
                kind: 'move',
                startX: this.robot.x,
                startZ: this.robot.z,
                heading: this.robot.heading,
                distance: instruction.distance,
                duration: instruction.distance / this.linearSpeed,
                remainingSeconds: instruction.distance / this.linearSpeed
            };
        }

        if (instruction.type === 'backward') {
            return {
                instruction,
                kind: 'move',
                startX: this.robot.x,
                startZ: this.robot.z,
                heading: this.robot.heading,
                distance: -instruction.distance,
                duration: instruction.distance / this.linearSpeed,
                remainingSeconds: instruction.distance / this.linearSpeed
            };
        }

        if (instruction.type === 'turn') {
            const signedDegrees = instruction.direction === 'left'
                ? instruction.degrees
                : -instruction.degrees;
            return {
                instruction,
                kind: 'turn',
                startHeading: this.robot.heading,
                signedDegrees,
                duration: instruction.degrees / this.turnSpeed,
                remainingSeconds: instruction.degrees / this.turnSpeed
            };
        }

        if (instruction.type === 'wait') {
            return {
                instruction,
                kind: 'wait',
                duration: instruction.seconds,
                remainingSeconds: instruction.seconds
            };
        }

        if (instruction.type === 'home') {
            return {
                instruction,
                kind: 'home',
                duration: 0,
                remainingSeconds: 0
            };
        }

        throw new Error(`Unsupported instruction type "${instruction.type}".`);
    }

    applyInstructionProgress(active, progress) {
        if (active.kind === 'move') {
            const radians = active.heading * Math.PI / 180;
            const distance = active.distance * progress;
            this.robot.x = active.startX + distance * Math.sin(radians);
            this.robot.z = active.startZ + distance * Math.cos(radians);
            return;
        }

        if (active.kind === 'turn') {
            this.robot.heading =
                ((active.startHeading + active.signedDegrees * progress) % 360 + 360) % 360;
            return;
        }

        if (active.kind === 'home') {
            resetRobot(this.robot);
        }
    }

    finishActiveInstruction() {
        const instruction = this.activeInstruction.instruction;

        if (instruction.type === 'forward') {
            moveForward(this.robot, 0);
        } else if (instruction.type === 'backward') {
            moveBackward(this.robot, 0);
        }

        this.activeInstruction = null;
    }

    pause() {
        if (this.status === 'running') {
            this.status = 'paused';
            this.onPause();
            this.onStateChange(this.status);
        }
    }

    resume() {
        if (this.status === 'paused') {
            this.status = 'running';
            this.onResume();
            this.onStateChange(this.status);
        }
    }

    stop() {
        if (this.status === 'running' || this.status === 'paused') {
            this.status = 'stopped';
            this.activeInstruction = null;
            this.onStop();
            this.onStateChange(this.status);
        }
    }

    reset() {
        resetRobot(this.robot);
        this.status = 'idle';
        this.instructions = [];
        this.currentIndex = -1;
        this.activeInstruction = null;
        this.onStateChange(this.status);
    }
}
