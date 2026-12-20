import {type ReactNode, type RefObject, useEffect, useRef, useState} from "react";
import type {Variant} from "../../types/variant";
import type {IconToken} from "../Icon/iconRegistry";
import {Modal, type ModalProps} from "../Modal/Modal";
import {useModalContext} from "../Modal/ModalContext";
import {StagedModalCards} from "./StagedModalCards";
import styles from "./StagedModal.module.css";

/** One uniquely identified stage of a staged modal. */
export type StagedModalStage = {
    id: string;
    title: string;
    subtitle?: string;
    icon?: IconToken;
    iconVariant?: Variant;
    content: ReactNode;
};

/** Props for a staged modal sequence. */
export type StagedModalProps = Omit<ModalProps, "children" | "className" | "onEscape"> & {
    stages: readonly StagedModalStage[];
    onStageComplete?: (stage: StagedModalStage, index: number) => Promise<boolean | void>;
    onStoryComplete?: () => Promise<boolean | void>;
    onError?: (error: unknown) => void;
    backText?: string;
    nextText?: string;
    finishText?: string;
    className?: string;
};

type StoryProps =
    Pick<StagedModalProps, "stages" | "onStageComplete" | "onStoryComplete" | "onError" | "backText" | "nextText" | "finishText">
    & { escapeRef: RefObject<(() => void) | null> };

const StagedModalStory = ({
                              stages,
                              onStageComplete,
                              onStoryComplete,
                              onError,
                              backText = "Back",
                              nextText = "Next",
                              finishText = "Finish",
                              escapeRef
                          }: StoryProps) => {
    const modal = useModalContext();
    const [index, setIndex] = useState(0);
    const [storyKey, setStoryKey] = useState(0);
    const wasClosed = useRef(false);
    const [visited, setVisited] = useState(() => new Set([0]));
    const [transition, setTransition] = useState<{ from: number; direction: "forward" | "back" }>();
    const [pending, setPending] = useState(false);
    const [rejected, setRejected] = useState(false);
    const busy = useRef(false);
    const alive = useRef(true);
    const openRef = useRef(modal.isOpen);
    const generation = useRef(0);
    if (openRef.current !== modal.isOpen) {
        openRef.current = modal.isOpen;
        generation.current += 1;
    }
    const transitionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const rejectionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
            clearTimeout(transitionTimer.current);
            clearTimeout(rejectionTimer.current);
        };
    }, []);
    useEffect(() => {
        if (!modal.isOpen) {
            wasClosed.current = true;
            return;
        }
        if (wasClosed.current) {
            setStoryKey((value) => value + 1);
            wasClosed.current = false;
        }
        setIndex(0);
        setVisited(new Set([0]));
        setTransition(undefined);
        setPending(false);
        setRejected(false);
        busy.current = false;
        clearTimeout(transitionTimer.current);
        clearTimeout(rejectionTimer.current);
    }, [modal.isOpen]);
    const reject = () => {
        setRejected(true);
        clearTimeout(rejectionTimer.current);
        rejectionTimer.current = setTimeout(() => setRejected(false), 250);
    };
    const move = (next: number, direction: "forward" | "back") => {
        setRejected(false);
        clearTimeout(rejectionTimer.current);
        setVisited((previous) => new Set([...previous, next]));
        setTransition({from: index, direction});
        setIndex(next);
        transitionTimer.current = setTimeout(() => setTransition(undefined), 500);
    };
    const back = () => {
        if (busy.current || transition) return;
        if (index === 0) modal.requestClose();
        else move(index - 1, "back");
    };
    escapeRef.current = back;
    const finishTransition = () => {
        clearTimeout(transitionTimer.current);
        setTransition(undefined);
    };
    const next = async () => {
        if (busy.current || transition || !stages[index]) return;
        busy.current = true;
        const request = generation.current;
        setPending(true);
        try {
            const accepted = await onStageComplete?.(stages[index], index);
            if (!alive.current || !openRef.current || request !== generation.current) return;
            if (accepted === false) {
                reject();
                return;
            }
            if (index === stages.length - 1) {
                const finished = await onStoryComplete?.();
                if (!alive.current || !openRef.current || request !== generation.current) return;
                if (finished === false) {
                    reject();
                    return;
                }
                modal.forceClose();
            } else move(index + 1, "forward");
        } catch (error) {
            if (alive.current && openRef.current && request === generation.current) {
                reject();
                onError?.(error);
            }
        } finally {
            if (request === generation.current) {
                busy.current = false;
                if (alive.current) setPending(false);
            }
        }
    };
    if (!stages.length) return null;
    return <StagedModalCards key={storyKey} stages={stages} index={index} visited={visited} transition={transition}
                             pending={pending} rejected={rejected}
                             canClose={modal.canClose} backText={backText} nextText={nextText} finishText={finishText}
                             onBack={back} onNext={() => void next()} onTransitionEnd={finishTransition}/>;
};

/** Renders a modal sequence with animated, reversible stages and asynchronous completion guards. */
export const StagedModal = ({
                                stages,
                                onStageComplete,
                                onStoryComplete,
                                onError,
                                backText,
                                nextText,
                                finishText,
                                className,
                                ...modalProps
                            }: StagedModalProps) => {
    const escapeRef = useRef<(() => void) | null>(null);
    return stages.length > 0 ? <Modal {...modalProps} onEscape={() => escapeRef.current?.()}
                                      className={[styles.shell, className].filter(Boolean).join(" ")}>
        <StagedModalStory stages={stages} onStageComplete={onStageComplete} onStoryComplete={onStoryComplete}
                          onError={onError}
                          backText={backText} nextText={nextText} finishText={finishText} escapeRef={escapeRef}/>
    </Modal> : null;
};
