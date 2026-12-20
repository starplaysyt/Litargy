# SYS_Hotkeys

## 1. Purpose & Scope

Named actions are registered with `useHotkeys` in nested, focus-based `HotkeyScope` owners. A shared
`HotkeyBindingsProvider` stores a single map of action IDs to physical-key combinations. Applications own loading and
saving this map; no persistence is built in.

## 2. Architecture & Decisions Log

| Date       | Decision                                                                          | Rationale                                                                |
|:-----------|:----------------------------------------------------------------------------------|:-------------------------------------------------------------------------|
| 2026-12-14 | Resolve handlers by React ownership and focus, with explicit isolated boundaries. | Nested pages override ancestors while modal scopes can block them.       |
| 2026-12-14 | Use one provider-owned action-to-shortcut map across scopes.                      | Bindings can be loaded and changed independently of scope registrations. |
| 2026-12-14 | Record a single physical keydown with its modifiers.                              | Shortcuts use the same `KeyboardEvent.code` format as dispatch.          |

## 3. Configuration / Tokens / Contracts

`HotkeyBindingsProvider` takes `initialBindings?: Record<string, string>` and `children`. Initial values are read once.
`useHotkeyBindings()` returns `bindings`, `setBinding(action, shortcut)`, and `replaceBindings(bindings)`. Both setters
update the shared in-memory map. `replaceBindings` replaces the whole map, for example after loading settings. The hook
and every `HotkeyScope` require a provider ancestor.

`HotkeyScope` accepts `children`, `isolated?: boolean` (default false), and `className`. It renders a focusable `div`
with `tabIndex={-1}`; account for this wrapper in layout. It has no color tokens. Scopes do not hold their own bindings;
the same action ID always resolves to the same provider value.

Call `useHotkeys(action, handler, options?)` under a scope. Options are `enabled` (default true), `preventDefault`
(false), `allowRepeat` (false), and `exact` (true). A handler receives the native `KeyboardEvent`. Bindings are strings
such as `Mod+Shift+KeyK`, `Ctrl+Digit1`, or `Escape`. Use physical `KeyboardEvent.code` values for the key; modifiers
are `Ctrl` (or `Control`), `Alt`, `Shift`, `Meta`, and `Mod` (Meta on Apple platforms, Ctrl elsewhere), case
insensitive. Additional modifiers are rejected unless `exact` is false. Input and editable targets are supported.
Composition and already-prevented events are ignored.

The focused scope and then its ancestors are searched for matching enabled handlers. All matches in the nearest matching
scope run, and ancestors do not. An isolated scope stops the scope search at itself. Missing bindings do not run.
Changes to the shared map and callbacks are observed on rerender. Registrations are removed on unmount.

`KeyListener` records one keydown and the event's modifiers. Its `onChange` can call `setBinding`; see
`COM_KeyListener.md` for interaction and browser limitations.

## 4. Integration & Usage Rules

```tsx
const SearchAction = () => {
  const { bindings, setBinding } = useHotkeyBindings();
  useHotkeys("search", openSearch, { preventDefault: true });
  return <KeyListener value={bindings.search} onChange={(shortcut) => setBinding("search", shortcut)} />;
};

<HotkeyBindingsProvider initialBindings={{ search: "Mod+KeyK" }}>
  <HotkeyScope><SearchAction /></HotkeyScope>
</HotkeyBindingsProvider>
```

Use `replaceBindings` when settings arrive from an application-managed source. Wrap modal contents in
`<HotkeyScope isolated>` to block ancestor hotkeys. `Modal` initially focuses the first focusable element inside an
isolated scope if present and restores focus after closing. React portals retain scope ownership for focus events.

## 5. Dependencies

React context, effects and DOM keyboard/focus events. No additional package or storage service is required.

## 6. Open Questions / Limitations

Scope selection is focus-based; it does not trap focus inside a modal. An isolated scope must contain the focused
element to isolate its ancestors. A root scope serves as fallback when focus is outside its subtree; applications should
use one root scope per document. Existing Modal Escape handling is independent of hotkey handlers; avoid binding Escape
to an additional modal action unless both behaviors are intended.
