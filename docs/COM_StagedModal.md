# COM_StagedModal

## 1. Purpose & Responsibility

`StagedModal` presents an ordered sequence of modal cards. It owns stage navigation and asynchronous completion guards,
while the caller supplies content and owns form data shared between stages. It reuses `Modal` for opening, closing,
overlay, focus restoration, scroll locking and stacked Escape behavior.

## 2. Decomposition Map

- `StagedModal.tsx` — sequence state, completion callbacks, cancellation and modal composition.
- `StagedModalCards.tsx` — mounted stage cards, shared header/footer and focus on navigation.
- `StagedModal.module.css` — card appearance, directional and rejection animations.
- `Modal`, `ModalHeader`, `ModalBody`, `ModalFooter` — dialog lifecycle and existing layout primitives.

## 3. Props & Types

`StagedModalProps` accepts the `ModalProps` opening, closing, size and variant props except `children` and `onEscape`,
plus:

- `stages: readonly StagedModalStage[]`, each with a unique stable `id`, `title`, optional `subtitle`, `icon`,
  `iconVariant`, and `content: ReactNode`. Keep stage order and IDs stable while open. An empty array renders no modal.
- `onStageComplete?: (stage, index) => Promise<boolean | void>` runs before every forward transition, including the
  final stage. Returning `false` cancels the transition.
- `onStoryComplete?: () => Promise<boolean | void>` runs after successful completion of the final stage. Returning
  `false` keeps the modal open; otherwise it closes programmatically.
- `onError?: (error: unknown) => void` receives rejected promises. An error cancels the transition or close and produces
  the rejection animation.
- `backText`, `nextText`, `finishText` default to `Back`, `Next`, and `Finish`; `className` is applied to the modal
  shell.

Calls are serialized while pending, and navigation buttons show the pending state. A result received after the modal
unmounts is ignored. On first stage, Back requests a user close and is hidden when `canClose` is false. On subsequent
stages, Back navigates without calling completion callbacks. Enter in a single-line field requests the next stage using
the same async guards; native button, multiline field, select, composition, and expanded ComboBox interactions are not
intercepted. Escape navigates back on internal stages and requests close on the first stage. Backdrop and close button
follow the `Modal` contract; `canClose=false` disables user dismissal but does not prevent successful story completion
from closing. Controlled `open` owners must update `open` in `onClose`.

Visited stages remain mounted but hidden and inert, preserving their local React state until the modal closes. Unvisited
stages mount on first entry. Closing animates the modal out and then unmounts all stages; reopening starts at the first
stage. Caller-owned state persists according to the caller's lifecycle.

## 4. Visual & Styling Contract

`StagedModal.module.css` uses component surface and border variables and standard modal radius, border, shadow and
motion tokens. The common backdrop remains fixed while complete cards animate: forward with the old card moving left and
the new card entering from the right; backward reverses those directions. A refused transition shakes the current card;
`prefers-reduced-motion` reduces animation duration. The shell retains the existing modal size constraints.

## 5. Compatibility Matrix

| Context          | Behavior                                                                                                                                                                                                                                                                                                                                 |
|------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Modal stack      | Reuses Modal's stack and body scroll lock.                                                                                                                                                                                                                                                                                               |
| Floating pickers | Existing Modal portal elevation and Escape behavior apply.                                                                                                                                                                                                                                                                               |
| Keyboard focus   | Modal focuses on open and restores focus on close; opening and entering another stage focus its first visible enabled field; if none exists, focus goes to the Next or Finish button once the transition ends. Escape on an internal stage navigates back; a floating popup can intercept it first. Hidden and outgoing cards are inert. |
| Async guards     | Forward buttons are disabled during validation and transitions; user dismissal is still governed by `canClose`.                                                                                                                                                                                                                          |

## 6. Usage Examples & Interaction Capabilities

```tsx
<StagedModal
  open={open}
  onClose={() => setOpen(false)}
  stages={[
    { id: "details", title: "Details", content: <DetailsForm /> },
    { id: "review", title: "Review", subtitle: "Check your details", content: <Review /> }
  ]}
  onStageComplete={async (_stage, index) => index !== 0 || await validateDetails()}
  onStoryComplete={async () => { await saveDetails(); }}
  onError={reportError}
/>
```

See `/modals` for an interactive three-stage example, asynchronous validation, a preserved local field, and the
user-close toggle.

## 7. Dependencies

React, `clsx`, `Modal`, `ModalHeader`, `ModalBody`, `ModalFooter`, `Button`, icon and variant types, and Litargy global
theme and variant styles.
