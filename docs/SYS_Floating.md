# SYS_Floating

## 1. Purpose & Scope

`SYS_Floating` defines the unified positioning, React Portal rendering, outside-dismissal, and inherited color-variant
resolution system for dropdowns, popups, and floating pickers across Litargy via `useFloating`.

## 2. Architecture & Decisions Log

| Date       | Decision                                                                                                       | Rationale                                                                                                                   |
|:-----------|:---------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------------------------------|
| 2026-12-10 | Implemented `useFloating` using `createPortal(..., document.body)` with `position: fixed` and `--z-dropdown`.  | Prevents floating popups from being clipped by `overflow: hidden` ancestors (modals, panels, containers).                   |
| 2026-12-10 | Added automatic upward viewport flip when space below the anchor is below `14rem` and more space exists above. | Keeps dropdowns usable near the bottom of the viewport.                                                                     |
| 2026-12-10 | Added capture-phase window `scroll` and `resize` listeners while open.                                         | Keeps portaled floating surfaces anchored when nested scrollable containers scroll.                                         |
| 2026-12-10 | Resolved nearest `.variant-*` class from `anchorRef.current.closest('[class*="variant-"]')`.                   | Preserves inherited color variants (such as `InputLabel`'s `.variant-danger` error cascade) across `document.body` portals. |

## 3. Configuration / Tokens / Contracts

```ts
export type FloatingAlign = "start" | "center" | "end";

export type UseFloatingOptions = {
  isOpen: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  floatingRef: RefObject<HTMLElement | null>;
  verticalAnchorRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
  offsetRem?: number;
  maxHeightRem?: number;
  matchAnchorWidth?: boolean;
  align?: FloatingAlign;
};

export type UseFloatingResult = {
  floatingStyle: CSSProperties;
  variantClass: string | undefined;
  renderPortal: (content: ReactNode) => ReactPortal | null;
};
```

- `offsetRem` (default `0.4`): Vertical gap in `rem` between anchor and floating element, converted via live root `html`
  `font-size` (`1rem = 10px`).
- `maxHeightRem` (default `24`): Maximum height in `rem`, clamped to available viewport space.
- `matchAnchorWidth` (default `true`): Syncs floating width to `anchorRef`'s bounding width.

## 4. Integration & Usage Rules

1. Pass `anchorRef` (trigger/input box) and `floatingRef` (the portaled wrapper element inside `renderPortal`) to
   `useFloating`.
2. Apply `floatingStyle` and `variantClass` to the root wrapper rendered inside `renderPortal(...)`.
3. Dismissal triggers automatically on `Escape` or `pointerdown` outside both `anchorRef` and `floatingRef`.
4. Parent widgets implementing `onLeave` should check
   `!anchorRef.current?.contains(relatedTarget) && !floatingRef.current?.contains(relatedTarget)` so interacting with
   portaled content does not prematurely trigger `onLeave`.

## 5. Dependencies

- **External:** `react`, `react-dom` (`createPortal`).
- **Internal Litargy:** `styles/theme.css` (`--z-dropdown`).

## 6. Open Questions / Limitations

- Currently targets `document.body` directly via `createPortal`; custom portal roots can be added later if nested
  fullscreen containers require them.
