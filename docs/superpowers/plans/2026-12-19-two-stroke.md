# `proj/two-stroke` Implementation Plan

> **For agentic workers:** Implementing inline per user approval ("开始"). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create `proj/two-stroke` in the `motion-library` monorepo replicating the core "二笔画" (00:52–01:44) single-stroke & two-stroke motion graphics sequence from `BV1FQ96BEEXS`.

**Architecture:** Modular Remotion project with a pure-TypeScript SVG arc-length sampling & path-morphing library (`src/lib/pathEngine.ts`), mathematically verified single-centerline stroke definitions (`src/lib/shapes.ts`), reusable animated stroke/node/caption primitives (`src/components/`), 6 independent scenes (`src/scenes/`), and a deterministic procedural WAV synthesizer (`scripts/generate-audio.mjs`).

**Tech Stack:** Remotion `4.0.548`, `@remotion/media`, `@remotion/paths`, React 19, TypeScript 5.8, Node.js 22 (`node:test`).

**Spec:** `docs/superpowers/specs/2026-12-19-two-stroke-design.md`

## Global Constraints
- Canvas `1920x1080`, `30fps`, total `960` frames (32.0s).
- Reuse root monorepo dependencies and `remotion.shared.ts`; no standalone `node_modules` inside `proj/two-stroke`.
- Pure single-centerline SVG strokes (`fill="none"`, round caps/joins) on `#111111` charcoal background.
- Every Euler path must be continuous with measurable positive length and clean 0→1 `stroke-dashoffset` traversal.
- Both `npm run typecheck` and unit tests (`node --test`) must pass cleanly; visually verify key frames via `remotion still` and start Remotion Studio for live preview.

## Review Focus
- Morphing between straight line / polyline / duck and circle / quatrefoil / dragonfly must never invert, kink wildly, or jump between keyframe boundaries (`t=0` and `t=1` must match target shapes exactly).
- `stroke-dashoffset` reveal at `progress=0` must render completely invisible (no stray round dot leaking at the start vertex!).
- Euler paths for Duck, Dragonfly, Pigeon, Fish, and Bison must match their two-stroke construction overlays cleanly (no misaligned seam or floating disconnected segment).
- Chinese Serif typography for 「二笔画」 must render with an actual installed macOS serif font rather than falling back to sans-serif.
- Audio generation script must output valid 48kHz stereo WAV synchronized with all 6 act boundaries without clipping (`|sample| <= 0.95`).

---

### Task 1: Scaffold `proj/two-stroke` Workspace & Start Remotion Studio
**Files:**
- Create: `proj/two-stroke/package.json`, `proj/two-stroke/tsconfig.json`, `proj/two-stroke/remotion.config.ts`
- Create: `proj/two-stroke/src/index.ts`, `proj/two-stroke/src/Root.tsx`, `proj/two-stroke/src/TwoStrokeVideo.tsx`
- Modify: `package.json` (add `dev:two-stroke`, `build:two-stroke`, `render:two-stroke`)

- [ ] Scaffold minimal workspace files, register scripts in root `package.json`, link workspace via `npm install --offline`, verify `npm run typecheck -w two-stroke`, and start Remotion Studio in daemon mode.

### Task 2: Pure-TS SVG Path Resampling, Morphing & Geometry Engine + Tests
**Files:**
- Create: `proj/two-stroke/src/lib/pathEngine.ts`
- Create: `proj/two-stroke/src/lib/shapes.ts`
- Create: `proj/two-stroke/src/lib/timing.ts`
- Create: `proj/two-stroke/scripts/pathEngine.test.mjs` (or TS-checked test via Node strip-types)

- [ ] Implement cubic/quadratic/line SVG path parser, arc-length table, uniform N-point resampler, `morphPoints(a, b, t)`, `pointsToSmoothSvgPath(pts, closed)`, and endpoint/tangent query helpers.
- [ ] Define high-precision single-centerline SVG geometry for all 5 figures (`DUCK`, `DRAGONFLY`, `PIGEON`, `FISH`, `BISON`), including morph keyframes, Stroke 1 & Stroke 2 overlays, odd-vertex coordinates, and unified Euler trail paths.
- [ ] Write automated unit tests verifying continuity, closed-loop closure (`dist(start, end) < 2`), morph boundary fidelity (`t=0`, `t=0.5`, `t=1`), bounding-box centering, and positive arc lengths; run tests and confirm PASS.

### Task 3: Reusable Motion Primitives & 6 Scenes
**Files:**
- Create: `proj/two-stroke/src/components/StageBackground.tsx`
- Create: `proj/two-stroke/src/components/StrokeReveal.tsx`
- Create: `proj/two-stroke/src/components/OddVertexDot.tsx`
- Create: `proj/two-stroke/src/components/CaptionPill.tsx`
- Create: `proj/two-stroke/src/scenes/Scene1DuckLine.tsx`
- Create: `proj/two-stroke/src/scenes/Scene2DragonflyLoop.tsx`
- Create: `proj/two-stroke/src/scenes/Scene3PigeonMerge.tsx`
- Create: `proj/two-stroke/src/scenes/Scene4FishTwoStroke.tsx`
- Create: `proj/two-stroke/src/scenes/Scene5BisonTwoStroke.tsx`
- Create: `proj/two-stroke/src/scenes/Scene6TitleReveal.tsx`

- [ ] Build reusable components with zero dot-leak at `progress=0`, crisp layered glow, and smooth spring/bezier timing.
- [ ] Implement all 6 scenes matching the exact visual rhythm and palette of `BV1FQ96BEEXS` `00:52–01:44`.
- [ ] Wire `TwoStrokeVideo.tsx` and `Root.tsx` (master `TwoStroke` + `Scenes` folder with all 6 individual scene previews + inline `defaultProps`).

### Task 4: Procedural Synchronized Soundtrack
**Files:**
- Create: `proj/two-stroke/scripts/generate-audio.mjs`
- Output: `proj/two-stroke/public/audio/soundtrack.wav`

- [ ] Synthesize clean minimalist ambient pad + soft marimba/pluck accents + subtle swoosh/reveal transients locked to exact act & stroke timestamps (`0s`, `5.5s`, `11s`, `16.5s`, `22s`, `28s`), normalized safely below `-1dBFS`.
- [ ] Wire `<Audio src={staticFile('audio/soundtrack.wav')} />` conditionally via `enableAudio`.

### Task 5: Visual Frame Verification, Typecheck & Polish
- [ ] Run `npm run typecheck` across the whole monorepo and run geometry tests.
- [ ] Render key frames from every scene via `npx remotion still` into scratch and visually inspect EVERY rendered frame with `read_file` to verify geometry fidelity, proportions, gradients, font rendering, and layout; iterate on any visual imperfection until crisp!
- [ ] Verify Remotion Studio is running smoothly and provide the live preview URL to the user.
