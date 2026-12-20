# COM_KeyListener

## 1. Purpose & Responsibility

`KeyListener` displays a controlled shortcut value and captures one physical keydown with optional modifiers. It does
not persist values, manage bindings, interpret sequences, or provide field labels.

## 2. Decomposition Map

- `KeyListener` renders an input-like field, manages listening state, and invokes `onChange` on capture.
- `formatKeyEvent` translates one native keyboard event to the shared physical-code shortcut format.
- `useHotkeyBindings` optionally updates application-wide bindings; `InputLabel` supplies a label.

## 3. Props & Types

```ts
type KeyListenerProps = {
  value?: string;
  onChange?: (shortcut: string) => void;
  disabled?: boolean;
  placeholder?: string;
  variant?: Variant;
  className?: string;
};
```

`value` defaults to an empty string; the parent controls its displayed value. `onChange` fires once after a successful
capture. `disabled` defaults to false, `variant` to `inherit`, and the placeholder to `Click to record a shortcut`.

## 4. Visual & Styling Contract

`Input/inputBase.module.css` and `.input-control` provide the same base surface, geometry, typography, and disabled
state as `TextInput`. `KeyListener.module.css` restores the editable input appearance and hover/focus states despite the
native `readOnly` attribute used to prevent text editing. Colors use `--comp-*` tokens and inherit label error variants.

## 5. Compatibility Matrix

| Context                                   | Contract                                                                                                     |
|:------------------------------------------|:-------------------------------------------------------------------------------------------------------------|
| InputLabel / Panel / ToolBar / SplitPanel | Full-width input-like field; label using `InputLabel`.                                                       |
| HotkeyScope                               | Recording stops keyboard propagation and prevents defaults, so recorded shortcuts do not run scope handlers. |
| Modal                                     | Recording Escape cancels rather than closing the modal; focus loss cancels recording.                        |

## 6. Usage Examples & Interaction Capabilities

```tsx
const { bindings, setBinding } = useHotkeyBindings();
<InputLabel label="Search shortcut">
  <KeyListener value={bindings.search} onChange={(shortcut) => setBinding("search", shortcut)} />
</InputLabel>
```

Click the field or focus it and press Enter or Space to start recording. A non-modifier key completes the recording;
modifier-only presses continue listening. Escape cancels, Tab cancels and moves focus, and blur cancels without changing
the value. While recording, shortcuts are prevented from triggering browser or bubble-phase application handlers.
Browser/OS-reserved shortcuts and capture-phase listeners may intercept events before the field receives them. Escape
and Tab cannot be recorded through this field. `Mod` represents Ctrl on non-Apple systems and Command on Apple systems;
other held Ctrl/Meta modifiers are preserved. Only combinations expressible in one browser keydown event are recorded.

## 7. Dependencies

React, `clsx`, the physical-key format used by `SYS_Hotkeys`, `Variant`, and the `.input-control` global style.
