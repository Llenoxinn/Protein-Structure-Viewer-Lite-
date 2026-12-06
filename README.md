# PDB Viewer

> A lightweight, portfolio-grade 3D protein structure viewer built with raw Three.js and React Three Fiber — zero NGL, Mol\*, or 3Dmol.js dependencies.

![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=fff)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=three.js&logoColor=fff)

![screenshot](./docs/screenshot.jpg)

## Features

- **PDB & mmCIF support** — fetch by RCSB accession ID (with automatic `.pdb` → `.cif` fallback), upload via button, or drag-and-drop local `.pdb`, `.ent`, and `.cif` files onto the viewport
- **5 raw-Three.js render modes** — **Cartoon** (secondary-structure helices, tapered beta-sheet ribbons, coils, plus bound HETATM ligands), **Ball+Stick** (instanced atoms + single-draw-call half-colored covalent bond cylinders), **Spheres** (van der Waals), **Backbone** (smooth `CA` / nucleic `P` spline), and **Both**
- **6 scientific color schemes** — **Element (CPK)**, **Chain**, **Secondary Structure**, **B-Factor** (blue→white→red flexibility gradient), **Hydrophobicity** (Kyte-Doolittle hydropathy scale), and **Residue** hash, with live custom swatches and scientific legends
- **3D Ångström distance measurements** — toggle Measure Mode (`D`) and click any two atoms to compute Euclidean distances in Å with dashed 3D lines and midpoint labels, or click any atom to pin its coordinates and B-factor
- **Interactive Sequence Strip** — browse per-chain 1-letter sequences with secondary-structure markers; hover to highlight a residue in 3D, click to smoothly focus the camera on its Cα atom
- **Structure filtering & metadata** — inspect parsed `HEADER`/`TITLE`/`EXPDTA`/`REMARK 2` resolution, toggle individual chains, ligands (`HETATM`), solvent water (`HOH`), depth cueing fog (`F`), and element composition
- **Camera presets & export** — axis presets (`Front`, `Back`, `Left`, `Right`, `Top`, `Iso`), auto-rotate (`Space`), one-click `${pdbId}-${renderMode}.png` export, and copyable shareable URL state
- **Instant Command Palette & Shortcuts** — press `Ctrl+K` / `⌘K` / `/` for zero-latency structure & action search, or `?` for the keyboard shortcuts modal
- **Curated specimens** — 8 ready-to-inspect structures (`1CRN`, `4HHB`, `2PTC`, `1BNA`, `3HHR`, `1UBQ`, `1GFL`, `6LU7`)
- **Theme system** — Light / Dark warm monochrome studio modes with Green, Biology Red, and Midnight Blue accents, honoring `prefers-reduced-motion`
- **Adaptive GPU LOD** — ≤1,500 atoms: 24-seg spheres, 1.5k–4k: 16-seg, 4k–8k: 10-seg, >8,000 atoms: GPU `Points`

## Stack

| Tool | Purpose |
|---|---|
| [Vite 6](https://vitejs.dev) | Dev server & production bundler (with split vendor chunks) |
| [React 18](https://reactjs.org) | UI framework |
| [Three.js](https://threejs.org) | Raw 3D rendering engine |
| [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) | React renderer for Three.js |
| [@react-three/drei](https://github.com/pmndrs/drei) | OrbitControls, Line, Html helpers |
| [Tailwind CSS 3](https://tailwindcss.com) | Warm monochrome light/dark design tokens & studio HUD |
| [GSAP 3](https://gsap.com) | Overview page ScrollTrigger choreography |

## Getting Started

```bash
git clone https://github.com/Llenoxinn/Protein-Structure-Viewer-Lite-.git
cd Protein-Structure-Viewer-Lite-
npm ci
npm run dev
```

Open `http://localhost:5173` in your browser. Type a PDB ID (try `1CRN`, `4HHB`, `1GFL`, or `6LU7`), press `⌘K` / `/` for the Command Palette, or drag-and-drop a local `.pdb` or `.cif` file.

## Verification

```bash
npm test          # Runs Node native unit tests (node --test)
npm run lint      # Runs ESLint + React Hooks + jsx-a11y checks
npm run build     # Builds production bundle via Vite (with lazy Overview chunk)
npm run test:e2e  # Runs headless Playwright visual & accessibility smoke tests
```

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `M` | Cycle render mode |
| `E` | Cycle color scheme |
| `D` | Toggle 3D Ångström distance measurement mode |
| `F` | Toggle depth cueing fog |
| `Space` | Toggle smooth auto-rotate |
| `R` | Reset camera framing |
| `Ctrl+K` / `/` | Open Command Palette |
| `?` | Open Keyboard Shortcuts modal |
| `Esc` | Close modal or cancel pending measurement |

## Project Structure

```
src/
├── App.jsx                          # Root state, URL sync, drag-drop, measurement & focus orchestration
├── index.css                        # Design tokens, custom easing curves, sliders, reduced-motion rules
├── components/
│   ├── ControlPanel.jsx             # Studio HUD layout orchestrator
│   ├── TopBar.jsx                   # Loader pill, metadata banner, tool toggles
│   ├── InspectorPanel.jsx           # Tabbed Structure / Display / Measure drawer
│   ├── SequenceStrip.jsx            # Interactive per-chain residue ribbon
│   ├── StudioDock.jsx               # Floating render mode, color scheme & camera preset dock
│   ├── CommandPalette.jsx           # Instant keyboard command palette
│   ├── ShortcutsModal.jsx           # Keyboard shortcuts reference modal
│   ├── AtomTooltip.jsx              # Hover info card with CPK dot, secondary structure & B-factor
│   ├── DropZoneOverlay.jsx          # Drag-and-drop file target overlay
│   ├── Toast.jsx                    # Interruptible status toast
│   ├── Icons.jsx                    # Unified 1.5px vector icon library
│   ├── LandingPage.jsx              # Editorial Overview showcase
│   ├── MolecularSchematics.jsx      # Self-contained SVG molecular schematics
│   ├── MoleculeScene.jsx            # R3F canvas composing modular scene primitives
│   └── scene/
│       ├── AtomSpheres.jsx          # Instanced spheres grouped by element
│       ├── AtomPoints.jsx           # GPU Points LOD fallback (>8k atoms)
│       ├── BackboneTube.jsx         # Catmull-Rom CA / P backbone splines
│       ├── BondCylinders.jsx        # Single-draw-call half-colored covalent bond cylinders
│       ├── CartoonRibbon.jsx        # Raw Three.js helices, Frenet beta sheets & coils
│       ├── MeasurementOverlay.jsx   # 3D dashed distance lines, midpoint Å badges & selection halos
│       └── CameraRig.jsx            # Auto-fit framing, axis presets, smooth focus lerp & PNG export
└── utils/
    ├── residueData.js               # 1-letter codes, Kyte-Doolittle scale, solvent & covalent radii
    ├── pdbParser.js                 # wwPDB parser (metadata, HELIX/SHEET, CONECT, sequences) + RCSB fetch
    ├── cifParser.js                 # Zero-dependency mmCIF parser & unified format dispatcher
    ├── bondInference.js             # O(N) spatial-hash covalent bond inference + CONECT support
    ├── colorSchemes.js              # 6 scientific color schemes + Inspector legend helpers
    ├── structureFilters.js          # Chain, ligand, solvent filtering & element composition
    ├── geometryMath.js              # Ångström distance, midpoint, bounding radius & camera axis vectors
    ├── urlState.js                  # Query-string state validation & shareable URL builder
    └── specimens.js                 # Curated RCSB specimen catalog
```

## Limitations

- No solvent-accessible surface rendering
- No multi-structure superposition or sequence alignment
- Very large structures (>15,000 atoms) automatically use Points LOD in sphere mode and skip spatial bond inference above 6,500 atoms to preserve interactive frame rates

## License

MIT
