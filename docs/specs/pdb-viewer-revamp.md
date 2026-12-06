# PDB Viewer Revamp Spec

## Goal

Upgrade **PDB Viewer** (`Protein-Structure-Viewer-Lite-`) into a richer, studio-grade 3D structural biology workspace built purely on raw Three.js + React Three Fiber — expanding file format support, rendering modes, scientific color schemes, structural inspection, and interactive UX while applying `emil-design-eng`, `ui-styling`, `ui-ux-pro-max`, `frontend-developer`, and `andrej-karpathy-skill` craft standards.

## Expected Behaviors (Checkable)

- [x] Parses wwPDB metadata (`HEADER`, `TITLE`, `EXPDTA`, `REMARK 2` resolution), `HELIX`/`SHEET` secondary structure, `bFactor`, `occupancy`, `recordType` (`ATOM`/`HETATM`), and solvent (`HOH`/`WAT`/`DOD`) flags.
- [x] Parses mmCIF (`.cif`) `_atom_site` coordinate tables and falls back from `.pdb` to `.cif` when fetching from RCSB PDB.
- [x] Extracts per-chain 1-letter and 3-letter residue sequences with Cα coordinates and secondary structure annotations.
- [x] Infers covalent bonds via `CONECT` records + spatial hash covalent-radii search in O(N) time.
- [x] Supports 6 scientific color schemes: `element`, `chain`, `secondary`, `bfactor`, `hydrophobicity`, and `residue`, plus accurate color scale legends.
- [x] Supports 5 raw-Three.js render modes: `cartoon` (secondary-structure styled ribbon), `ball-stick` (instanced atoms + bond cylinders), `spheres`, `backbone`, and `both`, while retaining adaptive LOD (>8,000 atoms → `Points`).
- [x] Supports per-chain visibility toggles, ligand (`HETATM`) toggle, water (`HOH`) toggle, and depth fog toggle.
- [x] Supports clicking atoms to pin/inspect coordinates + B-factor, and Measure Mode (`D`) to compute and render 3D Euclidean distances in Ångströms (Å).
- [x] Supports interactive Sequence Strip (hover highlights residue, click smoothly focuses camera on that residue) and camera axis presets (`Front`, `Back`, `Left`, `Right`, `Top`, `Iso`).
- [x] Supports drag-and-drop `.pdb`/`.ent`/`.cif` upload, instant Command Palette (`Ctrl+K` / `/`), Keyboard Shortcuts modal (`?`), shareable URL state sync, and interruptible toast notifications.
- [x] Revamps `LandingPage.jsx` with self-contained vector molecular visuals (zero `picsum.photos`), accurate LOD documentation, and `prefers-reduced-motion` support.
- [x] All pure utilities in `src/utils/` pass `npm test` (`node --test`) and the production bundle passes `npm run build`.

## Out of Scope

- External molecular viewer engines (NGL, Mol\*, 3Dmol.js).
- TypeScript migration.
- Backend APIs, authentication, or user accounts.
- Multi-structure superposition / structural alignment or solvent-accessible surface meshes.

## Task Checklist

- [x] 1. Repository `.github/` issue/PR templates and contributing guide
- [x] 2. Enhanced wwPDB parser (`metadata`, `HELIX`/`SHEET`, `bFactor`, `occupancy`, `recordType`, `isWater`, `CONECT`, sequences) + tests
- [x] 3. mmCIF parser (`src/utils/cifParser.js`) + RCSB `.cif` fallback + tests
- [x] 4. Covalent bond inference spatial hash (`src/utils/bondInference.js`) + tests
- [x] 5. Structure filters (`src/utils/structureFilters.js`) + tests
- [x] 6. Geometry math (`src/utils/geometryMath.js`: Ångström distance, camera presets, bounds) + tests
- [x] 7. URL state serializer (`src/utils/urlState.js`) + tests
- [x] 8. Expanded scientific color schemes (`secondary`, `bfactor`, `hydrophobicity`, legends) + tests
- [x] 9. CSS design tokens, motion curves, slider/focus polish, and reduced-motion rules (`src/index.css`, `index.html`, `tailwind.config.js`)
- [x] 10. Core UI primitives (`Icons.jsx`, `Toast.jsx`, `DropZoneOverlay.jsx`)
- [x] 11. Modular 3D scene components (`AtomSpheres`, `AtomPoints`, `BackboneTube`, `BondCylinders`, `CartoonRibbon`, `MeasurementOverlay`, `CameraRig`, `MoleculeScene`)
- [x] 12. Revamped Studio HUD (`TopBar`, `InspectorPanel`, `SequenceStrip`, `StudioDock`, `CommandPalette`, `ShortcutsModal`, `AtomTooltip`, `ControlPanel`)
- [x] 13. Root workspace wiring (`App.jsx`: URL sync, drag-drop, measurements, sequence focus, shortcuts, toasts)
- [x] 14. Revamped Overview page (`LandingPage.jsx`) with self-contained molecular visuals & accurate LOD specs
- [x] 15. Documentation update (`README.md`) and final spec check-off
