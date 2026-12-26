export function setStatus(editor, status) {
    const labels = {
        idle: 'Idle',
        running: 'Running',
        paused: 'Paused',
        stopped: 'Stopped',
        completed: 'Completed'
    };
    const label = labels[status] || status;
    editor.statusBadge.textContent = label;
    editor.statusBadge.className = `status-badge status-${status}`;
}

export function setOutput(editor, message, type = 'neutral') {
    editor.output.textContent = message;
    editor.output.className = `output output-${type}`;
}

export function formatInstruction(instruction) {
    if (!instruction) {
        return '';
    }
    if (instruction.type === 'forward') {
        return `FORWARD ${instruction.distance}`;
    }
    if (instruction.type === 'backward') {
        return `BACKWARD ${instruction.distance}`;
    }
    if (instruction.type === 'turn') {
        return `TURN ${instruction.direction.toUpperCase()} ${instruction.degrees}`;
    }
    if (instruction.type === 'wait') {
        return `WAIT ${instruction.seconds}`;
    }
    if (instruction.type === 'home') {
        return 'HOME';
    }
    return instruction.type.toUpperCase();
}
