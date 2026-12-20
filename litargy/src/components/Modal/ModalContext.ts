import {createContext, useContext} from "react";
import type {Variant} from "../../types/variant";

/** Context value shared by Modal with ModalHeader, ModalBody, ModalFooter, and nested custom wrappers. */
export type ModalContextValue = {
    isOpen: boolean;
    canClose: boolean;
    variant: Variant;
    titleId: string;
    requestClose: () => void;
    forceClose: () => void;
};

/** React context providing modal state and close delegates to nested modal subcomponents. */
export const ModalContext = createContext<ModalContextValue | null>(null);

/** Returns the active ModalContext or null when rendered outside a Modal. */
export const useModalContextOptional = (): ModalContextValue | null => {
    return useContext(ModalContext);
};

/** Returns the active ModalContext, throwing an error if used outside a Modal. */
export const useModalContext = (): ModalContextValue => {
    const ctx = useContext(ModalContext);
    if (!ctx) {
        throw new Error("useModalContext must be used inside a Modal.");
    }
    return ctx;
};
