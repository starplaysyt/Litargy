# React Buddy previews

This directory configures React Buddy for the Litargy monorepo demo. The IDE toolbox is already a demo dependency; no
additional palette package or configuration changes are required.

## Run

1. Build the library first: `npm --workspace=litargy run build`. The demo imports the public API and global styles from
   `litargy/dist`.
2. Start the demo: `npm --workspace=demo run dev`. Open the project in an IDE with the React Buddy plugin and connect
   its preview to the running demo server.
3. Open a registered component in React Buddy, or use its React Palette to choose a category and variant. Each public
   component, exported internal component, and exported demo page has a `ComponentPreview` path and palette entry.

For browser-only inspection while the Vite dev server is running, use `/?reactBuddy=1#/Button`,
`/?reactBuddy=1#/TablesPage`, or `/?reactBuddy=1#/REACT_BUDDY_PALETTE/Actions%20and%20feedback/Button/DEFAULT_VARIANT`.
The query flag is honored only by the Vite development server. React Buddy's own IDE dev-mode flag continues to work
without it. This manual path is for viewing; it does not replace the IDE plugin's editor integration.

## Structure and maintenance

- `previews.tsx` registers one explicit, unique `ComponentPreview` per supported component and supplies the shared
  layout, navigation and hotkey providers. The normal demo entry already supplies the router, theme, fonts and icon
  registration.
- `palette.tsx` groups explicit palette entries and variants by responsibility. Basic entries contain real components
  and sample props; context-dependent entries include the necessary parent or fixture. The interactive color variants
  use stateful examples.
- `fixtures.tsx` contains local sample data, stateful examples and table/provider/reference hosts. Table examples use
  local in-memory data; they do not call a backend.
- `useInitial.ts` reports immediate successful initialization and does not request credentials or remote services.

Public components are imported from `litargy`; component files exported from a source module but not the public entry
point are previewed separately using monorepo-relative imports. These source-only entries and templates involving
`PreviewTable`, `PreviewTableData`, `PreviewSourceTable`, or `PreviewInputRefs` are demo fixtures: adapt their imports,
data and providers when inserting code into another application. Components that are private to a module are shown
through their owning component or demo page; they are not exported solely for React Buddy. Hooks, contexts and codec
functions are not standalone visual components and do not receive standalone previews.

When adding or changing a component, update its preview and palette entry together with realistic required props.
Preserve explicit `ComponentPreview`, `Category`, `Component` and `Variant` JSX so the IDE can discover them. Components
requiring routing, modal or table context must be placed in the corresponding host. Verify with the library build,
`npm --workspace=demo run build`, and the IDE or manual browser preview. The production build lazily loads preview code
only when React Buddy dev mode is active.
