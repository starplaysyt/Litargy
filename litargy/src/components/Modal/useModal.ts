import {useCallback, useState} from "react";

/** Programmatic controller returned by useModal for managing modal open state. */
export type UseModalResult = {
    isOpen: boolean;
    open: () => void;
    close: () => void;
    toggle: () => void;
    setOpen: (next: boolean) => void;
};

/** Creates a lightweight open/close/toggle state controller for Modal. */
export const useModal = (initialOpen = false): UseModalResult => {
    const [isOpen, setIsOpen] = useState<boolean>(initialOpen);

    const open = useCallback(() => setIsOpen(true), []);
    const close = useCallback(() => setIsOpen(false), []);
    const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

    return {
        isOpen,
        open,
        close,
        toggle,
        setOpen: setIsOpen
    };
};
