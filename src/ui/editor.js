export const DEFAULT_PROGRAM = `FORWARD 2
TURN RIGHT 90
FORWARD 2
TURN RIGHT 90
FORWARD 2
TURN RIGHT 90
FORWARD 2
TURN RIGHT 90`;

export const EXAMPLE_PROGRAMS = Object.freeze({
    square: DEFAULT_PROGRAM,
    line: `FORWARD 3
WAIT 1
BACKWARD 3`,
    repeat: `REPEAT 4 {
    FORWARD 2
    TURN RIGHT 90
}`,
    home: `FORWARD 2
TURN RIGHT 45
FORWARD 1
HOME`
});

export function createEditor() {
    const panel = document.createElement('section');
    panel.className = 'editor-panel';

    panel.innerHTML = `
        <header class="panel-header">
            <div>
                <p class="eyebrow">Program</p>
                <h1>Robot instructions</h1>
            </div>
            <span id="status-badge" class="status-badge status-idle">Idle</span>
        </header>

        <div class="editor-options">
            <label for="example-select">Example</label>
            <select id="example-select">
                <option value="square">Square</option>
                <option value="line">Forward and back</option>
                <option value="repeat">Repeat block</option>
                <option value="home">Move and home</option>
            </select>

            <label for="speed-select">Speed</label>
            <select id="speed-select">
                <option value="0.5">0.5x</option>
                <option value="1" selected>1x</option>
                <option value="2">2x</option>
                <option value="4">4x</option>
            </select>
        </div>

        <div class="editor-wrap">
            <label class="sr-only" for="code-editor">Robot program</label>
            <textarea id="code-editor" spellcheck="false" aria-label="Robot program"></textarea>
        </div>

        <div class="controls" aria-label="Simulation controls">
            <button id="run-button" class="button button-primary" type="button">Run</button>
            <button id="pause-button" class="button" type="button" disabled>Pause</button>
            <button id="stop-button" class="button" type="button" disabled>Stop</button>
            <button id="reset-button" class="button" type="button">Reset</button>
        </div>

        <div id="output" class="output output-neutral" role="status" aria-live="polite">
            Ready to compile.
        </div>
    `;

    const textarea = panel.querySelector('#code-editor');
    textarea.value = DEFAULT_PROGRAM;

    return {
        panel,
        textarea,
        statusBadge: panel.querySelector('#status-badge'),
        output: panel.querySelector('#output'),
        runButton: panel.querySelector('#run-button'),
        pauseButton: panel.querySelector('#pause-button'),
        stopButton: panel.querySelector('#stop-button'),
        resetButton: panel.querySelector('#reset-button'),
        exampleSelect: panel.querySelector('#example-select'),
        speedSelect: panel.querySelector('#speed-select')
    };
}
