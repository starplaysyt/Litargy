import {useEffect, useRef} from "react";
import clsx from "clsx";
import {Button} from "../Button/Button";
import {ModalBody} from "../Modal/ModalBody";
import {ModalContext, useModalContext} from "../Modal/ModalContext";
import {ModalFooter} from "../Modal/ModalFooter";
import {ModalHeader} from "../Modal/ModalHeader";
import {focusModalContent} from "../Modal/focusModal";
import type {StagedModalStage} from "./StagedModal";
import styles from "./StagedModal.module.css";

type Props = {
    stages: readonly StagedModalStage[];
    index: number;
    visited: Set<number>;
    transition?: { from: number; direction: "forward" | "back" };
    pending: boolean;
    rejected: boolean;
    canClose: boolean;
    backText: string;
    nextText: string;
    finishText: string;
    onBack: () => void;
    onNext: () => void;
    onTransitionEnd: () => void;
};

/** Renders the mounted cards and their shared stage navigation. */
export const StagedModalCards = ({
                                     stages,
                                     index,
                                     visited,
                                     transition,
                                     pending,
                                     rejected,
                                     canClose,
                                     backText,
                                     nextText,
                                     finishText,
                                     onBack,
                                     onNext,
                                     onTransitionEnd
                                 }: Props) => {
    const modal = useModalContext();
    const currentRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const card = currentRef.current;
        if (card) focusModalContent(card);
    }, [index]);
    useEffect(() => {
        const card = currentRef.current;
        if (!transition && card && document.activeElement === card) focusModalContent(card);
    }, [transition]);
    return <div className={styles.stack}>
        {stages.map((stage, position) => {
            if (!visited.has(position)) return null;
            const current = position === index;
            const outgoing = transition?.from === position;
            const visible = current || outgoing;
            const context = current ? modal : {...modal, titleId: `${modal.titleId}-${position}`};
            return <div key={stage.id} ref={current ? currentRef : undefined} tabIndex={current ? -1 : undefined}
                        inert={!current || undefined} aria-hidden={!current || undefined}
                        onKeyDown={(event) => {
                            if (!current || event.key !== "Enter" || event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                            const target = event.target;
                            if (!(target instanceof HTMLInputElement) || ["button", "submit", "reset", "checkbox", "radio", "file", "color", "range"].includes(target.type)) return;
                            if (target.closest('[aria-expanded="true"], [contenteditable="true"]')) return;
                            event.preventDefault();
                            onNext();
                        }}
                        onAnimationEnd={(event) => {
                            if (current && transition && event.target === event.currentTarget) onTransitionEnd();
                        }}
                        className={clsx(styles.card, !visible && styles.hidden, current && transition && styles[`${transition.direction}In`], outgoing && styles[`${transition?.direction}Out`], current && rejected && styles.rejected)}>
                <ModalContext.Provider value={context}>
                    <ModalHeader title={stage.title} subtitle={stage.subtitle} icon={stage.icon}
                                 iconVariant={stage.iconVariant}/>
                    <ModalBody>{stage.content}</ModalBody>
                    <ModalFooter showEscHint={false}>
                        <div className={styles.navigation}>
                            {(position > 0 || canClose) &&
                                <Button text={backText} kind="ghost" size="1" disabled={pending || Boolean(transition)}
                                        onClick={onBack}/>}
                            <span className={styles.next} data-modal-primary><Button
                                text={position === stages.length - 1 ? finishText : nextText} kind="primary"
                                variant="primary" size="1" loading={current && pending} disabled={Boolean(transition)}
                                onClick={onNext}/></span>
                        </div>
                    </ModalFooter>
                </ModalContext.Provider>
            </div>;
        })}
    </div>;
};
