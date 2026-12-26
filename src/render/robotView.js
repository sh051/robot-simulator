export class RobotView {
    constructor(object) {
        this.object = object;
    }

    sync() {
        throw new Error('RobotView.sync() must be implemented by a concrete robot view.');
    }
}
