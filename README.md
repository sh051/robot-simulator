# Robot Movement Simulator

A small browser-based Three.js robot simulator. This project is still in progress.

Write a simple program in the code panel, run it, and watch a rectangular robot move in the 3D scene.

<img width="2516" height="1306" alt="image" src="https://github.com/user-attachments/assets/167af95a-5d80-44b4-a2fb-4cf5a031dc62" />

## Commands

```text
FORWARD 2
BACKWARD 1
TURN LEFT 90
TURN RIGHT 45
WAIT 1
HOME

REPEAT 4 {
    FORWARD 2
    TURN RIGHT 90
}
```

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173/`.

## Check the project

```bash
npm test
npm run build
```

## Current features

- Three.js 3D scene and robot view
- Forward, backward, turn, wait, repeat, and home commands
- Lexer, parser, compiler, and animated executor
- Run, pause, stop, and reset controls
- Example programs and speed options
