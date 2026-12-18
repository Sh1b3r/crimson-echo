# AGENTS.md — Acoustic Echolocation Puzzle ("Crimson Echo")

## 1. Project Overview & Architecture
A browser-based 2D puzzle game about acoustic echolocation (inspired by Daredevil's radar sense). The player drags and rotates acoustic walls made of different materials to bounce, refract, or dampen sound waves emitted from a central point, revealing the silhouette of a hidden hollow object and identifying its shape.

### Tech Stack & File Structure
- Strictly vanilla **HTML5, CSS3, and ES6+ JavaScript** with zero external frameworks, bundlers, or CDN dependencies.
- **Direct Local Execution (`file://` compatibility):** Do NOT use `type="module"` or ES `import`/`export` syntax, as opening `index.html` directly from the filesystem triggers CORS errors in browsers. Load classic `<script src="..."></script>` files sequentially in `index.html` using a clean global namespace (e.g., `window.EchoGame = window.EchoGame || {}`).
- File structure:
  - `index.html` — Canvas markup, minimalist tactical HUD (scan percentage, shape-selection modal/bar, pulse button, auto-pulse toggle, level indicator, mute toggle), and sequential script tags.
  - `style.css` — Dark tactical minimalism using CSS custom properties (`:root`), custom cursors, zero visual clutter.
  - `js/materials.js` — Acoustic material definitions, physical coefficients, and custom stroke rendering helpers.
  - `js/physics.js` — 2D raycasting, segment-segment intersection, reflection vectors, refraction/transmission, and energy attenuation.
  - `js/audio.js` — Procedural sonar ping and echo synthesis using Web Audio API (no external audio files).
  - `js/levels.js` — Level definitions (emitter coordinates, hidden target shape & contour segments, movable and locked walls).
  - `js/main.js` — Main `requestAnimationFrame` loop, high-DPI Canvas rendering, drag-and-drop wall positioning, and rotation controls.

## 2. Visual Style & Color Palette
- **Color System (`:root`):**
  - Background: `#260012` (deep dark burgundy).
  - Sound waves & active UI accents: `#e1278a` (neon magenta-pink).
  - Sound emitter: `#ff2a2a` (pulsing crimson dot with subtle radial glow).
  - Hidden target object: `#6e6e73` (hollow grey outline, invisible in the dark until struck by sound waves).
- **Canvas Rendering Rules:**
  - Create smooth wave motion trails by filling the canvas each frame with `rgba(38, 0, 18, 0.18)` instead of `clearRect`.
  - Use `ctx.globalCompositeOperation = 'lighter'` when drawing wave particles and impact glows so overlapping waves naturally intensify.
  - Avoid generic UI templates (no drop-shadow cards, rainbow gradients, or bulky buttons). Keep the HUD sleek, sharp, and radar-like.

## 3. Sound Physics & Wall Materials
Each wall is a line segment assigned a material with `reflect` ($R$), `transmit` ($T$), `absorb` ($A$), and `scatter` (angular spread) coefficients:
1. `concrete` (**Concrete**): $R = 0.90, T = 0.02, \text{scatter} = 0.02$. Near-perfect acoustic mirror. Visual: thick solid line.
2. `glass` (**Glass**): $R = 0.45, T = 0.50, \text{scatter} = 0.06$. Splits waves into reflected and transmitted rays with slight refraction. Visual: double thin parallel lines.
3. `wood` (**Wood**): $R = 0.35, T = 0.45, \text{scatter} = 0.20$. Transmits a diffused, noisy signal. Visual: dashed line.
4. `foam` (**Acoustic Foam**): $R = 0.05, T = 0.08, \text{scatter} = 0.35$. Absorbs waves and kills unwanted echoes. Visual: wavy or dotted soft line.

### Simulation Constraints
- Maximum `4` bounces per wave particle.
- Discard particles when `energy < 0.05`.
- Cap total active particles at `2500` to maintain a locked 60 FPS.

## 4. Coding & Quality Standards
- Write complete, production-ready code with zero `// TODO` placeholders.
- Properly scale the Canvas for `window.devicePixelRatio` and map mouse/touch coordinates accurately.
- Verify all script load orders in `index.html` and check for runtime errors before finishing.