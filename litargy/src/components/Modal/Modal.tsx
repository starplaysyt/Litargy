import clsx from "clsx";
import {type ReactNode, useCallback, useEffect, useId, useMemo, useRef, useState} from "react";
import {createPortal} from "react-dom";
import type {Variant} from "../../types/variant";
import styles from "./Modal.module.css";
import {ModalContext, type ModalContextValue} from "./ModalContext";
import {focusModalContent} from "./focusModal";

/** Preset maximum widths for Modal dialogs. */
export type ModalSize = "sm" | "md" | "lg";

/** Props for the Modal component. */
export type ModalProps = {
    open?: boolean;
    defaultOpen?: boolean;
    onOpen?: () => void;
    onClose?: () => void;
    onEscape?: () => void;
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
                          onEscape,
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
    const [retained, setRetained] = useState(isOpen);
    const present = isOpen || retained;
    const isOpenRef = useRef(isOpen);
    isOpenRef.current = isOpen;

    useEffect(() => {
        if (isOpen) {
            setRetained(true);
            return;
        }
        if (!retained) return;
        const timer = window.setTimeout(() => setRetained(false), 300);
        return () => window.clearTimeout(timer);
    }, [isOpen, retained]);

    const onOpenRef = useRef(onOpen);
    const onCloseRef = useRef(onClose);
    const onEscapeRef = useRef(onEscape);
    onOpenRef.current = onOpen;
    onCloseRef.current = onClose;
    onEscapeRef.current = onEscape;

    const wasOpenRef = useRef(false);
    const closedViaDelegateRef = useRef(false);
    const pointerDownOnBackdropRef = useRef(false);
    const dialogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!present || typeof document === "undefined") return;
        const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        return () => {
            if (previous?.isConnected) previous.focus();
        };
    }, [present]);

    useEffect(() => {
        if (!isOpen || typeof document === "undefined") return;
        const dialog = dialogRef.current;
        if (!dialog) return;
        const container = dialog.querySelector<HTMLElement>('[data-hotkey-isolated="true"]') ?? dialog;
        focusModalContent(container);
    }, [isOpen, present]);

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

    const requestCloseRef = useRef(requestClose);
    requestCloseRef.current = requestClose;
    useEffect(() => {
        if (!present || typeof document === "undefined") return;

        if (openModalStack.length === 0) {
            savedBodyOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";
        }
        openModalStack.push(modalId);

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || !isOpenRef.current) return;
            if (openModalStack[openModalStack.length - 1] !== modalId) return;
            if (onEscapeRef.current) onEscapeRef.current();
            else requestCloseRef.current();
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
    }, [present, modalId]);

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

    if (!present || typeof document === "undefined") {
        return null;
    }

    return createPortal(
        <ModalContext.Provider value={contextValue}>
            <div
                className={clsx(styles.backdrop, !isOpen && styles.backdropClosing)}
                onAnimationEnd={(event) => {
                    if (!isOpen && event.target === event.currentTarget) setRetained(false);
                }}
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
                    data-state={isOpen ? "open" : "closing"}
                    inert={!isOpen || undefined}
                    tabIndex={-1}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={titleId}
                    className={clsx(
                        styles.dialog,
                        !isOpen && styles.dialogClosing,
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
