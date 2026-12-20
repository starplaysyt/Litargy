import type {FocusEventHandler, KeyboardEventHandler, RefObject} from "react";
import {Icon} from "../Icon/Icon";
import type {IconToken} from "../Icon/iconRegistry";
import styles from "./TableInput.module.css";

type TableInputProps = {
    anchorRef: RefObject<HTMLDivElement | null>;
    inputRef: RefObject<HTMLInputElement | null>;
    value: string;
    label: string;
    placeholder?: string;
    disabled?: boolean;
    readOnly?: boolean;
    inputMode?: "text" | "decimal" | "numeric";
    popupIcon?: IconToken;
    popupOpen?: boolean;
    onChange: (value: string) => void;
    onBlur: FocusEventHandler<HTMLDivElement>;
    onKeyDown: KeyboardEventHandler<HTMLDivElement>;
    onTogglePopup?: () => void;
};

/** Renders a compact, width-constrained input for a table cell. */
export const TableInput = ({
                               anchorRef,
                               inputRef,
                               value,
                               label,
                               placeholder,
                               disabled,
                               readOnly,
                               inputMode = "text",
                               popupIcon,
                               popupOpen,
                               onChange,
                               onBlur,
                               onKeyDown,
                               onTogglePopup
                           }: TableInputProps) => (
    <div ref={anchorRef} className={styles.field} onBlur={onBlur} onKeyDown={onKeyDown}
         onClick={(event) => event.stopPropagation()}>
        <input
            ref={inputRef}
            className={styles.input}
            type="text"
            autoFocus
            autoComplete="off"
            aria-label={label}
            aria-expanded={popupIcon ? popupOpen : undefined}
            aria-haspopup={popupIcon === "calendar" ? "dialog" : popupIcon ? "listbox" : undefined}
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            inputMode={inputMode}
            onClick={() => {
                if (readOnly && popupIcon) onTogglePopup?.();
            }}
            onChange={(event) => onChange(event.target.value)}
        />
        {popupIcon && <button type="button" className={styles.trigger}
                              aria-label={popupIcon === "calendar" ? "Open calendar" : "Open options"}
                              aria-expanded={popupOpen} disabled={disabled} onClick={onTogglePopup}>
            <Icon icon={popupIcon} size="1"/>
        </button>}
    </div>
);
