# COM_HotkeyScope

## 1. Purpose & Responsibility

`HotkeyScope` provides a focus-based ownership boundary for action handlers. Shared action bindings live in
`HotkeyBindingsProvider`, not the scope. Neither component loads or saves settings, traps focus, or renders visual
controls.

## 2. Decomposition Map

- `HotkeyBindingsProvider` owns the shared in-memory action-to-shortcut map.
- `useHotkeyBindings` exposes the map and setters.
- `HotkeyScope` owns the DOM boundary and scope context.
- `useHotkeys` registers actions in the closest scope.
- `hotkeyMatching` resolves physical keyboard combinations and dispatches events.
- `HotkeyContext` holds private scope and registration state.

## 3. Props & Types

`HotkeyScopeProps` contains optional `children`, `isolated` (default false), and `className`.
`HotkeyBindingsProviderProps` contains optional `children` and `initialBindings`. `HotkeyOptions` configures `enabled`,
`preventDefault`, `allowRepeat`, and `exact`. See `SYS_Hotkeys.md` for the full contract.

## 4. Visual & Styling Contract

`HotkeyScope.module.css` sets `min-width: 0` on its DOM wrapper. It consumes no color or theme tokens. Consumers can use
`className` to adapt layout.

## 5. Compatibility Matrix

| Container                            | Contract                                                                                       |
|:-------------------------------------|:-----------------------------------------------------------------------------------------------|
| Modal                                | Wrap dialog contents in an isolated scope. Modal focuses inside it on open.                    |
| Panel, SplitPanel, AppShell, ToolBar | Wrapper participates in layout; apply a class if sizing is required.                           |
| InputLabel                           | Shortcuts work while input is focused; the wrapper must not break the label's expected layout. |
| Portals                              | React-owned focus events retain their enclosing scope.                                         |

## 6. Usage Examples & Interaction Capabilities

```tsx
const SearchAction = () => {
  useHotkeys("search", () => openSearch(), { preventDefault: true });
  return <input aria-label="Search" />;
};

<HotkeyBindingsProvider initialBindings={{ search: "Mod+KeyK" }}>
  <HotkeyScope><SearchAction /></HotkeyScope>
</HotkeyBindingsProvider>
```

`SYS_Hotkeys.md` defines conflicts, isolation, focus, modifier matching, and loading application-managed settings.

## 7. Dependencies

React, DOM keyboard and focus events, and the internal `useHotkeys` hook and matching logic. No global color styles are
required.
