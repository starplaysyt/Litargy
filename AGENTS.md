# AGENTS.md — Litargy Design System & Monorepo Guide

This document defines the mandatory rules, architecture, conventions, workflows, and verification steps for all AI
agents working in the **Litargy** repository.

---

## 1. Visual Identity & Design Philosophy

**Litargy** is a strict, minimalist, corporate dark UI component library built around:

- **Typography**: Local variable **`Roboto Mono`** (`100–700`, normal & italic, self-hosted `.woff2` files, zero
  external CDN).
- **Color Palette**: Deep dark neutral surfaces (`#0A0A0F` page background, `#141419` / `#1D1D25` / `#21212B` panels)
  paired with a high-contrast **dark-yellow accent** (`#facc14` / `#e7b108`) and harmonized semantic status palettes
  (`danger`, `warning`, `info`, `success`).
- **Geometry & Motion**: Rounded panels and controls (`1.2rem` / `0.8rem` / `0.6rem`), crisp `0.1rem`–`0.2rem` borders,
  subtle focus/hover glow shadows, and smooth state transitions.

---

## 2. Mandatory Agent Collaboration Rules

1. **Never make silent or unilateral decisions.** If any requirement is ambiguous, incomplete, or involves a design
   choice, ask the user before proceeding.
    - Ask when deciding how a system or component should behave.
    - Ask when components have compatibility mismatches or don't fit together cleanly.
    - Ask before introducing a new global system, token, layout rule, or architectural pattern.
    - Ask when encountering environment, build, configuration, or tooling issues unrelated to the main task.
    - Ask via the environment's question tool (`ask_user` when available, or direct questions) and wait for the user's
      decision.
2. **Never invent specifications.** If a behavior or contract is not defined in `docs/` or explicitly requested by the
   user, ask immediately.
3. **Ask before changing tooling or dependencies.** Do **not** install new npm packages, modify `package.json`,
   `tsconfig.json`, `vite.config.ts`, or introduce test runners / linters without explicit user approval.
4. **Decomposition requires confirmation.** Before building a component, propose how it should be decomposed
   (`1 component = 1 responsibility`) and confirm each subcomponent's responsibility with the user. If a component is
   complex enough that splitting it would add friction instead of clarity, confirm skipping decomposition with the user
   first.
5. **Strict Language Separation.**
    - **English only**: All code, identifiers, JSDoc summaries, `docs/*.md`, `AGENTS.md`, demo copy, and Git commit
      messages.
    - **Russian in chat only**: When communicating with the user in Russian, reply in Russian while keeping all
      workspace artifacts in English.

---

## 3. Repository Structure & Where to Find Information

| Path                                  | Purpose                                                                                     | When to Read                                         |
|:--------------------------------------|:--------------------------------------------------------------------------------------------|:-----------------------------------------------------|
| `/home/user/package.json`             | Root npm workspace scripts (`build:lib`, `dev:demo`, `build:demo`, `build`)                 | Checking build/run commands                          |
| `/home/user/README.md`                | High-level workspace overview and build flow                                                | Onboarding or checking `litargy -> demo` build order |
| `/home/user/docs/SYS_DesignSystem.md` | Core tokens, typography scale, 3-layer color architecture, TS & CSS rules                   | Before touching styles, variants, sizing, or tokens  |
| `/home/user/docs/SYS_Floating.md`     | Portal positioning, z-index layering, outside-click/Escape behavior                         | Building or modifying popups, menus, pickers         |
| `/home/user/docs/SYS_Layouts.md`      | `AppShell`, `scrollMode`, `TopBar`, `Sidebar`, layout presets                               | Building pages, shells, or full-height layouts       |
| `/home/user/docs/SYS_Navigation.md`   | `NavigationProvider`, route matching, access control, unsaved guards                        | Adding/modifying routes or navigation rules          |
| `/home/user/docs/COM_*.md`            | Individual component specs, props, CSS contracts, compatibility, deps                       | Before reusing or modifying any existing component   |
| `/home/user/docs/_TEMPLATE_SYS.md`    | Required template for new `SYS_*.md` files                                                  | Documenting a new global system                      |
| `/home/user/docs/_TEMPLATE_COM.md`    | Required template for new `COM_*.md` files                                                  | Documenting a new component                          |
| `/home/user/litargy/src/index.ts`     | Public library exports (components, hooks, utilities, types)                                | Checking public API surface or adding new exports    |
| `/home/user/litargy/src/styles/`      | Global stylesheets (`fonts.css`, `theme.css`, `variants.css`, `base.css`, `typography.css`) | Inspecting available CSS tokens and utility classes  |
| `/home/user/litargy/src/types/`       | Shared TS types (`Variant`, `ComponentKind`, layout, navigation, typography)                | Reusing existing prop union types                    |
| `/home/user/litargy/src/components/`  | All UI component implementations (`*.tsx` + `*.module.css`)                                 | Reading or adding components                         |
| `/home/user/demo/src/App.tsx`         | Demo navigation tree and layout shell switcher                                              | Registering new demo pages/routes                    |
| `/home/user/demo/src/pages/`          | Interactive showcase pages for every system and component                                   | Seeing real usage patterns and adding showcases      |

---

## 4. Technology Stack & Workspace Commands

- **Stack**: React (`^19`, peer `^18 || ^19`), TypeScript (`^5.7`, `strict: true`), Vite (`^6`, Library Mode +
  `vite-plugin-dts`), `clsx`, `react-router-dom` (`^6 || ^7` peer dependency), `@fontsource-variable/roboto-mono`.
- **Package Manager**: `npm` workspaces (`litargy/`, `demo/`).

### Key Commands (run from `/home/user`)

- Install dependencies:
  ```bash
  npm install
  ```
- Typecheck library only:
  ```bash
  npm --workspace=litargy run typecheck
  ```
- Build `litargy` library (`dist/litargy.js`, `dist/litargy.cjs`, `dist/style.css`, `dist/index.d.ts`, `dist/styles/`):
  ```bash
  npm run build:lib
  ```
- Build full workspace (`litargy` first, then `demo` typecheck + Vite build):
  ```bash
  npm run build
  ```
- Start `demo` dev server (`0.0.0.0:5173`):
  ```bash
  npm run dev:demo
  ```

**Critical Build Rule**: `demo` consumes the compiled output in `litargy/dist/`, **not** raw `litargy/src/` files. After
any change inside `litargy/`, always rebuild `litargy` (`npm run build:lib` or `npm run build`). If Vite serves stale
cached `dist/` bundles in `demo`, clear `demo/node_modules/.vite` and `node_modules/.vite` and restart the dev server.

---

## 5. TypeScript & Code Authoring Rules

1. **Exported Arrow Functions Only**:
    - Write components as exported lambda functions
      (`export const Component = ({ ... }: ComponentProps) => { return (...); };`).
    - Do **not** use React class components.
    - Destructure props cleanly when concise, or use `(props: ComponentProps)` when a component has many optional props.
2. **Type Aliases Only (`type`)**:
    - Define prop contracts as `export type <ComponentName>Props = { ... };`.
    - Do **not** use unnecessary `interface` declarations or over-engineered TypeScript constructs.
    - Reuse shared types from `litargy/src/types/` (`Variant`, `ComponentKind`, `SpaceToken`, `RadiusToken`,
      `ControlSize`, `IconToken`, etc.).
3. **Zero Inline Comments**:
    - Do **not** write inline implementation comments (`// ...` or `/* ... */`) explaining what code does.
    - The **only** allowed comments in code are **brief JSDoc summary comments (`/** ... */`) on exported symbols**
      (exported components, hooks, types, and utility functions). All architectural explanations, rationale, and
      behavior belong in `docs/`.
4. **Single Responsibility (`1 component = 1 responsibility`)**:
    - Keep state/data coordination, layout shells, triggers, and interactive primitives separated into focused files
      inside `litargy/src/components/<ComponentName>/`.
    - Keep pure codecs/formatters in `litargy/src/utils/`.

---

## 6. Styling, CSS Architecture & Component Compatibility

### 6.1 `rem` Scale & Base Rules

- `base.css` sets `html { font-size: 62.5%; }`, establishing **`1rem = 10px`**.
- Express all widths, heights, padding, gaps, borders, corner radii, and font sizes in `rem` or theme CSS variables
  (never hardcoded `px` except zero or intentional pixel math).
- `base.css` applies `box-sizing: border-box;` and `transition: all var(--transition-normal);` globally.
    - **Exception**: For pointer-dragged thumbs, resizable panes, and drag-resizable textareas (`ColorArea`,
      `ColorSlider`, `SplitPanel`, `TextArea`), explicitly override `transition` in the component's CSS Module so
      dragging does not lag behind the pointer.

### 6.2 Global Styles vs. CSS Modules

- **Global stylesheets (`litargy/src/styles/`)** are loaded globally via `demo/src/index.css`
  (`@import "litargy/styles/index.css"; @import "litargy/style.css";`) linked in `demo/index.html`. Never import global
  stylesheets inside CSS Modules.
- Every component must use its own **CSS Module** (`<ComponentName>.module.css`).

### 6.3 Strict 3-Layer Color Architecture

1. **Layer 1 — Theme Tokens (`theme.css`, `.dark`)**:
    - Defines raw palette colors (`--color-*`), typography tokens (`--font-*`), spacing (`--space-*`, `--gap-*`), radii
      (`--corner-radius-*`), borders (`--border-width-*`), control/icon/spinner sizes (`--size-*`), shadows
      (`--shadow-*`), motion (`--transition-*`), and z-index layers (`--z-*`).
    - Also holds non-color geometry utility classes: `.icon-size-1..3`, `.spinner-size-1..3`, `.control-size-1..3`,
      `.input-control`.
2. **Layer 2 — Variants (`variants.css`, `.variant-*`)**:
    - Maps theme colors exclusively to semantic component variables (`--comp-*`): `--comp-bg`, `--comp-bg-hover`,
      `--comp-bg-active`, `--comp-soft`, `--comp-glow`, `--comp-surface`, `--comp-surface-2`, `--comp-surface-3`,
      `--comp-surface-elevated`, `--comp-surface-hover`, `--comp-surface-text`, `--comp-text`, `--comp-text-muted`,
      `--comp-text-dim`, `--comp-contrast`, `--comp-contrast-hover`, `--comp-selection-bg`, `--comp-selection-bg-hover`,
      `--comp-selection-text`, `--comp-border`, `--comp-border-hover`, `--comp-border-focus`, `--comp-divider`,
      `--comp-disabled-bg`, `--comp-disabled-text`, `--comp-disabled-border`, `--comp-shadow-glow`.
    - `variants.css` governs **colors only** (never spacing, radii, or sizes).
    - `body` sets `class="dark variant-secondary"`. Components default to `variant = "inherit"` so they cascade colors
      naturally from their nearest ancestor `.variant-*` class.
3. **Layer 3 — Component CSS Modules (`*.module.css`)**:
    - Consume **`--comp-*` variables only** for all colors. Never reference raw `--color-*` palette tokens directly in
      component CSS Modules.

### 6.4 Cross-Component Compatibility & Layout Rules

- Every component must look consistent and work reliably inside `Panel`, `Modal`, `ToolBar`, `SplitPanel`,
  `ScrollableContainer`, `InputLabel`, and `AppShell`.
- Floating surfaces (`ComboBox`, `DateInput`, `TimeInput`, `DateTimeInput`, `ColorInput`, `TopBar` overflow) must use
  `useFloating` so they portal to `document.body`, inherit the nearest `.variant-*` class, elevate `z-index` inside
  `[aria-modal="true"]`, clamp to viewport bounds, and close on outside pointer-down or `Escape`.
- `AppShell` and layout presets (`TopNavLayout`, `SidebarLayout`, `MinimalLayout`) default to `scrollMode="none"`
  (`100dvh`, `overflow: hidden`). Scrollable regions inside pages/panes must explicitly use `ScrollableContainer`.

---

## 7. Documentation Rules (`docs/`)

Every architectural decision, system, and component must be documented in `/home/user/docs/` in English:

- **Systems**: `docs/SYS_<SystemName>.md` using `docs/_TEMPLATE_SYS.md`.
- **Components**: `docs/COM_<ComponentName>.md` using `docs/_TEMPLATE_COM.md`.
- Keep documentation updated whenever an existing component or system changes (props, behavior, tokens, compatibility,
  or dependencies).
- Every `COM_*.md` document must cover:
    1. Purpose & Responsibility (Single Responsibility + explicit non-responsibilities)
    2. Decomposition Map
    3. Props & Types (`ComponentProps`, defaults, controlled/uncontrolled contracts)
    4. Visual & Styling Contract (CSS Module paths, `--comp-*` tokens, theme tokens)
    5. Compatibility Matrix (`Modal`, `Panel`, `InputLabel`, `ToolBar`, `SplitPanel`, etc.)
    6. Usage Examples & Interaction Capabilities (keyboard, pointer, events)
    7. Dependencies (internal Litargy symbols, external packages, style layers)

---

## 8. Mandatory Definition of Done (Per Component / Feature)

A component or feature is **not** complete until all 5 steps pass:

1. **Implementation**: Written in `litargy/src/components/<Name>/` (plus `litargy/src/utils/` if needed) adhering to
   decomposition, TS, JSDoc, and CSS Module rules.
2. **Public Export**: Component, subcomponents, helpers, and public types exported from `litargy/src/index.ts`.
3. **Documentation**: `docs/COM_<Name>.md` (or `docs/SYS_<Name>.md`) created or updated.
4. **Demo Showcase**: Interactive showcase added/updated in `demo/src/pages/` and wired into `demo/src/App.tsx` (using
   `withScrollPage(...)` for standard scrollable doc pages, or full-height directly for `scrollMode="none"` workspace
   pages).
5. **Verification**: `npm --workspace=litargy run typecheck && npm run build` completes with exit code `0`, and the
   `demo` dev server serves the target route with `HTTP/1.1 200 OK`.

---

## 9. Version Control (Git & GitHub) Rules

1. **Never push to GitHub without user knowledge and approval.**
2. **Never work in or commit to `main` (or `master`).**
    - Always ask the user which branch to work in before performing Git operations (including if `.git` is not yet
      initialized in the workspace).
3. **Local-first workspace edits**:
    - Keep edits locally in the workspace during development.
    - Commit, push, update the repository, or revert to previous versions **only when requested by the user**.
4. **Commit & Push Approval Workflow**:
    - When the user asks to commit or push changes to GitHub:
        1. Confirm the target branch (never `main`) if not already specified in the current session.
        2. Inspect the workspace diff/status and propose the exact commit message in the format below.
        3. Wait for explicit user approval of the commit message before running `git commit` (and `git push` to the
           target branch if requested).
5. **Mandatory Commit Message Format**:
    - Every commit message proposed by an agent must begin with `Agent - ` followed by structured work blocks:
   ```text
   Agent - <short commit title>

   - <work block 1: scoped description of changes in one component, hook, or system>

   - <work block 2: scoped description of changes in another component, hook, or system>

   - <work block 3: docs / demo updates if applicable>
   ```
    - Each work block must describe changes for a specific direction/unit (for example, `useFloating changed ...` in one
      block and `ColorInput changed ...` in a separate block).
