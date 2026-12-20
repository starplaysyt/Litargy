const visible = (element: HTMLElement) => !element.closest('[hidden], [inert], [aria-hidden="true"]') && element.getClientRects().length > 0;

/** Focuses the first visible field, preferred action, or available control in a modal region. */
export const focusModalContent = (container: HTMLElement) => {
    const fields = container.querySelectorAll<HTMLElement>('input:not([disabled]):not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]), select:not([disabled]), textarea:not([disabled])');
    const controls = container.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])');
    const preferred = Array.from(container.querySelectorAll<HTMLElement>('[data-modal-primary] button')).find(visible);
    const target = Array.from(fields).find(visible)
        ?? (preferred ? (preferred.matches(":disabled") ? container : preferred) : Array.from(controls).find(visible))
        ?? container;
    target.focus();
};
