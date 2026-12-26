# Robot Movement Simulator

A browser-based Three.js robot simulation with a simple instruction language.

> **Work in progress:** this project is still in its first development stage. Core movement, parsing, execution, and UI features are implemented, but it is not yet feature-complete.

## Features

- Three.js simulation viewport
- Rectangle-based robot abstraction
- Basic forward, backward, turn, wait, repeat, and home commands
- Lexer, parser, and compiler
- Animated instruction execution
- Run, pause, resume, stop, and reset controls
- Example programs and execution speed controls
- Live position and heading telemetry

## Run locally

```powers
npm install
npm run dev
```

Open `http://localhost:5173/`.

## Test

```powers
npm test
```

## Build

```powers
npm run build
```
