import clsx from "clsx";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState
} from "react";
import { createPortal } from "react-dom";
import type { Variant } from "../../types/variant";
import styles from "./Modal.module.css";
import { ModalContext, type ModalContextValue } from "./ModalContext";

/** Preset maximum widths for Modal dialogs. */
export type ModalSize = "sm" | "md" | "lg";

/** Props for the Modal component. */
export type ModalProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  canClose?: boolean;
  closeOnBackdrop?: boolean;
  size?: ModalSize;
  variant?: Variant;
  children?: ReactNode;
  className?: string;
};

const openModalStack: string[] = [];
let savedBodyOverflow: string | null = null;

/** Renders a portaled modal dialog with backdrop blur, Escape/backdrop close controls, variant styling, and ModalContext. */
export const Modal = ({
  open,
  defaultOpen = false,
  onOpen,
  onClose,
  canClose = true,
  closeOnBackdrop = true,
  size = "md",
  variant = "secondary",
  children,
  className
}: ModalProps) => {
  const modalId = useId();
  const titleId = `${modalId}-title`;
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState<boolean>(defaultOpen);
  const isOpen = isControlled ? open : internalOpen;

  const onOpenRef = useRef(onOpen);
  const onCloseRef = useRef(onClose);
  onOpenRef.current = onOpen;
  onCloseRef.current = onClose;

  const wasOpenRef = useRef(false);
  const closedViaDelegateRef = useRef(false);
  const pointerDownOnBackdropRef = useRef(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const container = dialog.querySelector<HTMLElement>('[data-hotkey-isolated="true"]') ?? dialog;
    const focusable = container.querySelector<HTMLElement>('button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    (focusable ?? container).focus();
    return () => { if (previous?.isConnected) previous.focus(); };
  }, [isOpen]);

  const forceClose = useCallback(() => {
    if (!isOpen) return;
    closedViaDelegateRef.current = true;
    if (!isControlled) {
      setInternalOpen(false);
    }
    onCloseRef.current?.();
  }, [isControlled, isOpen]);

  const requestClose = useCallback(() => {
    if (!canClose) return;
    forceClose();
  }, [canClose, forceClose]);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      closedViaDelegateRef.current = false;
      onOpenRef.current?.();
    } else if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      if (closedViaDelegateRef.current) {
        closedViaDelegateRef.current = false;
      } else {
        onCloseRef.current?.();
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return;

    if (openModalStack.length === 0) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    openModalStack.push(modalId);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (openModalStack[openModalStack.length - 1] !== modalId) return;
      requestClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      const index = openModalStack.lastIndexOf(modalId);
      if (index !== -1) {
        openModalStack.splice(index, 1);
      }
      if (openModalStack.length === 0) {
        document.body.style.overflow = savedBodyOverflow ?? "";
        savedBodyOverflow = null;
      }
    };
  }, [isOpen, modalId, requestClose]);

  const contextValue = useMemo<ModalContextValue>(
    () => ({
      isOpen,
      canClose,
      variant,
      titleId,
      requestClose,
      forceClose
    }),
    [canClose, forceClose, isOpen, requestClose, titleId, variant]
  );

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <ModalContext.Provider value={contextValue}>
      <div
        className={styles.backdrop}
        onPointerDown={(event) => {
          pointerDownOnBackdropRef.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (
            pointerDownOnBackdropRef.current &&
            event.target === event.currentTarget &&
            closeOnBackdrop
          ) {
            requestClose();
          }
          pointerDownOnBackdropRef.current = false;
        }}
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={clsx(
            styles.dialog,
            styles[`size-${size}`],
            variant !== "inherit" && `variant-${variant}`,
            className
          )}
        >
          {children}
        </div>
      </div>
    </ModalContext.Provider>,
    document.body
  );
};
