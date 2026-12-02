# C4 Studio

A tiny, dependency-free, drag-and-drop C4 diagram editor that runs entirely in your browser.

## Run it

Open `index.html` in a browser, or serve it locally:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

No build step, no npm, no internet needed.

## Features

- **Drag & drop** the four C4 element types onto the canvas: Person, Software System, Container, Component
- **Drag** elements to move them
- **Link mode**: connect two elements with a labeled relationship arrow
- **Double-click** any node or arrow to edit its label
- **Select + Delete** to remove an element (its arrows go with it)
- **Save / Load** diagrams as JSON
- **Export SVG** (vector, editable) and **Export PNG** (for slides/poster)
- **Autosaves** to the browser's localStorage

## Shortcuts

| Key | Action |
|---|---|
| Double-click | edit label/description |
| Delete / Backspace | remove selected element |
| Esc | cancel link mode |
| click background | deselect |

## File format

Diagrams are plain JSON (`nodes` with `type/label/desc/x/y`, `edges` with `from/to/label`), so they're diffable in git and easy to script against.

## Roadmap

- system boundary boxes (group containers inside a system)
- zoom & pan
- nicer label wrapping and arrows
- PlantUML / Structurizr DSL export
