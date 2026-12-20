# Litargy Workspace

Monorepo containing the **Litargy** UI component library (`litargy/`), its showcase application (`demo/`), and
architecture/component documentation (`docs/`).

## Structure

- `litargy/` — UI library built in Vite Library Mode (`dist/`).
- `demo/` — React + TypeScript + Vite + `clsx` + `react-router-dom` demo app consuming built `litargy`.
- `docs/` — System (`SYS_*`) and component (`COM_*`) specifications and templates.

## Prerequisites

Install workspace dependencies from the repository root:

```bash
npm install
```

## Build & Update Workflow (`litargy` -> `demo`)

Because `demo` imports the compiled library output from `litargy/dist/`, rebuild `litargy` after any library or global
style change before building or verifying `demo`:

1. **Build `litargy` library (ESM, CJS, `.d.ts`, and `dist/styles/`):**
   ```bash
   npm run build:lib
   ```
   This runs `vite build` inside `litargy/`, generating:
    - `litargy/dist/litargy.js` & `litargy/dist/litargy.cjs`
    - `litargy/dist/style.css` (compiled component CSS Modules)
    - `litargy/dist/index.d.ts` (via `vite-plugin-dts`)
    - `litargy/dist/styles/` (global CSS layers and local `Roboto Mono` `.woff2` fonts)

2. **Typecheck `litargy` (optional standalone check):**
   ```bash
   npm --workspace=litargy run typecheck
   ```

3. **Run `demo` in development mode:**
   ```bash
   npm run dev:demo
   ```
   After editing files inside `litargy/`, run `npm run build:lib` again so `litargy/dist/` updates for `demo` (Vite HMR
   will pick up updated `dist/` artifacts on reload/rebuild).

4. **Build `demo` for production:**
   ```bash
   npm run build:demo
   ```

5. **Full workspace build (library first, then demo):**
   ```bash
   npm run build
   ```
