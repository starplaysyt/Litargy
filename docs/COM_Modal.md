# COM_Modal

## 1. Purpose & Responsibility (Single Responsibility)

The Modal module provides a portaled, accessible dialog overlay (`Modal`) composed of three optional structural parts
(`ModalHeader`, `ModalBody`, `ModalFooter`), paired with a lightweight state controller (`useModal`) and shared
`ModalContext`.

- **`Modal`**: Moves focus on open to the first visible enabled field inside the first isolated HotkeyScope when present
  (otherwise inside the dialog); if none exists it focuses a marked primary action, then the first available control or
  the container. It restores the previously focused element after the close animation. It does not trap focus. Owns
  portal rendering to `document.body`, backdrop blur, body scroll locking, stacked `Escape` key handling, animated
  closing, `canClose` enforcement for user-initiated dismissal, `onOpen`/`onClose` transition callbacks, size
  constraints, and `ModalContext`.
- **`ModalHeader`**: Owns header presentation (optional icon badge with `iconVariant`, required `title`, optional
  `subtitle`, and context-aware close button hidden when `canClose === false`).
- **`ModalBody`**: Owns the scrollable content container, resetting surface tokens to `secondary` by default so nested
  inputs and buttons keep neutral borders even when `Modal` uses a semantic variant.
- **`ModalFooter`**: Owns bottom action layout (`align`: `"start" | "center" | "end" | "between"`) and optional
  `"ESC close"` / custom hint.
- **`useModal`**: Lightweight local state hook (`{ isOpen, open, close, toggle, setOpen }`) for encapsulated consumer
  modals.

## 2. Decomposition Map

- **`ModalContext.ts` (`ModalContext`, `useModalContext`, `useModalContextOptional`)** — Passes
  `{ isOpen, canClose, variant, titleId, requestClose, forceClose }` to any depth without `React.cloneElement`.
- **`useModal.ts` (`useModal`)** — Returns `{ isOpen, open, close, toggle, setOpen }`.
- **`Modal.tsx` + `Modal.module.css`** — Overlay portal, topmost modal stack, scroll lock, `onOpen`/`onClose`, and
  dialog shell.
- **`ModalHeader.tsx` + `ModalHeader.module.css`** — Icon box, `HeaderLabel`, optional `Paragraph` subtitle, and close
  `Button`.
- **`focusModal.ts`** — first-field and preferred-action focus selection.
- **`ModalBody.tsx` + `ModalBody.module.css`** — Scrollable content region with numeric `SpaceToken` padding.
- **`ModalFooter.tsx` + `ModalFooter.module.css`** — Aligned button row + optional ESC hint.

## 3. Props & Types (`ComponentProps`)

```ts
export type ModalSize = "sm" | "md" | "lg";
export type ModalFooterAlign = "start" | "center" | "end" | "between";

export type ModalProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  onEscape?: () => void;   // overrides default Escape handling
  canClose?: boolean;       // default true
  closeOnBackdrop?: boolean;// default true
  size?: ModalSize;         // default "md"
  variant?: Variant;        // default "secondary"
  children?: ReactNode;
  className?: string;
};

export type ModalHeaderProps = {
  title: string;
  subtitle?: string;
  icon?: IconToken;
  iconVariant?: Variant;    // default "inherit"
  onClose?: () => void;
  className?: string;
};

export type ModalBodyProps = {
  children?: ReactNode;
  padding?: SpaceToken;     // default "5"
  variant?: Variant;        // default "secondary"
  className?: string;
};

export type ModalFooterProps = {
  children?: ReactNode;
  align?: ModalFooterAlign; // default "end"
  hint?: string;
  showEscHint?: boolean;    // default true
  className?: string;
};
```

- `onEscape`, when supplied, replaces the default Escape action for the topmost modal, including when `canClose` is
  false. The caller is responsible for enforcing its desired behavior; other user close controls still respect
  `canClose`. Floating popups may intercept Escape first.
- Closing retains the dialog and scroll lock during the exit animation, then unmounts its contents. `onClose` retains
  its existing timing; a controlled owner must set `open` to `false`. An owner that removes `Modal` itself immediately
  cannot show an exit animation. Reopening during exit cancels the pending removal. Reduced-motion settings shorten the
  animation.
- **Programmatic vs User Close:**
    - `canClose={false}` disables user-initiated closing (`Escape`, backdrop click, and hides `ModalHeader`'s `X`
      button).
    - Programmatic closing (`modal.close()`, `setOpen(false)`, or `useModalContext().forceClose()`) **always** closes
      the modal regardless of `canClose` and invokes `onClose` cleanly once per open->close transition.

## 4. Visual & Styling Contract

- **CSS Modules:** `Modal.module.css`, `ModalHeader.module.css`, `ModalBody.module.css`, `ModalFooter.module.css`.
- **Theme & Variant tokens consumed:**
    - `--z-modal` (`300`), `--color-overlay`, `--blur-overlay`, `--shadow-2`, `--corner-radius-1..2`
    - `--comp-surface`, `--comp-surface-text`, `--comp-border`, `--comp-soft`
- **Floating compatibility (`useFloating`):** Any `ComboBox` or `FloatingList` anchored inside `[aria-modal="true"]`
  automatically elevates above `--z-modal` and intercepts `Escape` in capture phase before the modal closes.

## 5. Compatibility Matrix

| Context                                              | Behavior                                                                                                                           | Notes                                                                    |
|:-----------------------------------------------------|:-----------------------------------------------------------------------------------------------------------------------------------|:-------------------------------------------------------------------------|
| Encapsulated user modal (`useModal`)                 | Parent owns `isOpen`/`open`/`close`; child slots compose freely.                                                                   | Works with `ModalHeader`, `ModalBody`, `ModalFooter` in any combination. |
| `canClose={false}`                                   | Hides `X`, ignores `Escape` & backdrop click.                                                                                      | Programmatic `close()` / `forceClose()` still closes immediately.        |
| Nested `ComboBox` inside `ModalBody`                 | Dropdown portals above modal (`calc(var(--z-modal) + 20)`); `Escape` closes dropdown first.                                        | Verified in `demo` `CreateUserModal`.                                    |
| Semantic `Modal variant` (`danger`, `warning`, etc.) | Tints outer modal border/dividers and `ModalHeader` icon box; `ModalBody` & footer buttons stay neutral unless explicitly colored. | Prevents unwanted red/yellow input borders.                              |

## 6. Usage Examples & Interaction Capabilities

```tsx
import {
  Button,
  InputLabel,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  TextInput,
  useModal
} from "litargy";

export const CreateUserModal = () => {
  const modal = useModal();

  return (
    <>
      <Button text="New User" kind="primary" variant="primary" onClick={modal.open} />
      <Modal open={modal.isOpen} onClose={modal.close} variant="secondary">
        <ModalHeader icon="star" title="New User" subtitle="Create a new system user" />
        <ModalBody>
          <InputLabel label="Full Name" tag="required">
            <TextInput placeholder="Enter full name" />
          </InputLabel>
        </ModalBody>
        <ModalFooter align="end">
          <Button text="Cancel" onClick={modal.close} />
          <Button text="Create" kind="primary" variant="primary" onClick={modal.close} />
        </ModalFooter>
      </Modal>
    </>
  );
};
```

## 7. Dependencies

- **External:** `react`, `react-dom` (`createPortal`), `clsx`.
- **Internal Litargy:** `Button`, `HeaderLabel`, `Icon`, `Paragraph`, `SpaceToken`, `Variant`, `useFloating`.
