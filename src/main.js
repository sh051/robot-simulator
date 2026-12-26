import { createScene } from './render/scene.js';
import { RectangleRobotView } from './render/rectangleRobotView.js';
import { createRobot } from './robot/robot.js';
import { Executor } from './sim/executor.js';
import { compile } from './interpreter/compiler.js';
import { createEditor, DEFAULT_PROGRAM, EXAMPLE_PROGRAMS } from './ui/editor.js';
import { formatInstruction, setOutput, setStatus } from './ui/output.js';
import { LINEAR_SPEED, TURN_SPEED } from './sim/sim.js';
import './style.css';

const app = document.getElementById('app');
const workspace = document.createElement('main');
workspace.className = 'workspace';

const editor = createEditor();
const viewport = document.createElement('section');
viewport.className = 'viewport';
viewport.setAttribute('aria-label', 'Three.js robot simulation');

const telemetry = document.createElement('div');
telemetry.className = 'telemetry';
telemetry.innerHTML = `
    <div>
        <span>X</span>
        <strong id="telemetry-x">0.00</strong>
    </div>
    <div>
        <span>Z</span>
        <strong id="telemetry-z">0.00</strong>
    </div>
    <div>
        <span>Heading</span>
        <strong id="telemetry-heading">0°</strong>
    </div>
`;
viewport.append(telemetry);

workspace.append(viewport, editor.panel);
app.append(workspace);

const robot = createRobot();
const robotView = new RectangleRobotView();
robotView.sync(robot);

const scene = createScene({
    container: viewport,
    onFrame: (deltaSeconds) => {
        executor.update(deltaSeconds);
        robotView.sync(robot);
        document.getElementById('telemetry-x').textContent = robot.x.toFixed(2);
        document.getElementById('telemetry-z').textContent = robot.z.toFixed(2);
        document.getElementById('telemetry-heading').textContent =
            `${robot.heading.toFixed(0)}°`;
    }
});

scene.addRobotView(robotView);

const executor = new Executor(robot, {
    onInstruction: (instruction, index) => {
        setOutput(
            editor,
            `Instruction ${index + 1}: ${formatInstruction(instruction)}`,
            'running'
        );
    },
    onStateChange: (status) => {
        setStatus(editor, status);
        const active = status === 'running' || status === 'paused';
        editor.runButton.disabled = active;
        editor.pauseButton.disabled = status !== 'running' && status !== 'paused';
        editor.stopButton.disabled = !active;
    },
    onPause: () => setOutput(editor, 'Execution paused.', 'running'),
    onResume: () => setOutput(editor, 'Execution resumed.', 'running'),
    onStop: () => setOutput(editor, 'Execution stopped.', 'error'),
    onComplete: () => setOutput(editor, 'Program completed successfully.', 'success')
});

editor.exampleSelect.addEventListener('change', () => {
    executor.reset();
    robotView.sync(robot);
    editor.textarea.value =
        EXAMPLE_PROGRAMS[editor.exampleSelect.value] || DEFAULT_PROGRAM;
    editor.pauseButton.textContent = 'Pause';
    setStatus(editor, 'idle');
    setOutput(editor, 'Example loaded. Ready to compile.', 'neutral');
});

editor.speedSelect.addEventListener('change', () => {
    const multiplier = Number(editor.speedSelect.value);
    executor.linearSpeed = LINEAR_SPEED * multiplier;
    executor.turnSpeed = TURN_SPEED * multiplier;
});

editor.runButton.addEventListener('click', () => {
    try {
        const instructions = compile(editor.textarea.value);
        executor.run(instructions);
        setOutput(
            editor,
            instructions.length === 0
                ? 'Program completed successfully.'
                : `Compiled ${instructions.length} instruction${instructions.length === 1 ? '' : 's'}.`,
            'success'
        );
    } catch (error) {
        setStatus(editor, 'idle');
        setOutput(editor, error.message, 'error');
    }
});

editor.pauseButton.addEventListener('click', () => {
    if (executor.status === 'paused') {
        executor.resume();
    } else {
        executor.pause();
    }
    editor.pauseButton.textContent = executor.status === 'paused' ? 'Resume' : 'Pause';
});

editor.stopButton.addEventListener('click', () => {
    executor.stop();
});

editor.resetButton.addEventListener('click', () => {
    executor.reset();
    robotView.sync(robot);
    editor.pauseButton.textContent = 'Pause';
    setOutput(editor, 'Robot reset. Ready to compile.', 'neutral');
});

