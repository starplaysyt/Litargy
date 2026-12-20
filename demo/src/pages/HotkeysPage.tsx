import {useState} from "react";
import {
    Badge,
    Button,
    Divider,
    HeaderLabel,
    HotkeyBindingsProvider,
    HotkeyScope,
    InputLabel,
    KeyListener,
    Modal,
    ModalBody,
    ModalFooter,
    ModalHeader,
    Panel,
    Paragraph,
    Section,
    Stack,
    TextInput,
    useHotkeyBindings,
    useHotkeys
} from "litargy";

type ActionProps = {
    report: (value: string) => void;
};

const ModalActions = ({report}: ActionProps) => {
    const [lastAction, setLastAction] = useState("No modal action yet");
    useHotkeys("modalAction", () => {
        setLastAction("Modal action triggered");
        report("Modal action triggered");
    }, {preventDefault: true});

    return (
        <Stack gap="3">
            <Paragraph>
                Press Mod + K to trigger the modal action. The page and global actions are blocked by the isolated
                scope.
            </Paragraph>
            <InputLabel label="Try shortcuts while typing">
                <TextInput placeholder="Focus here and press Mod + K"/>
            </InputLabel>
            <Panel surface="2" padding="3" radius="2">
                <Stack direction="row" align="center" gap="2" wrap>
                    <Badge text="Modal" variant="warning"/>
                    <Paragraph size="small">{lastAction}</Paragraph>
                </Stack>
            </Panel>
        </Stack>
    );
};

const PageActions = ({report, shortcut}: ActionProps & { shortcut: string }) => {
    const [open, setOpen] = useState(false);
    useHotkeys("sharedAction", () => report("Page action triggered"), {preventDefault: true});

    return (
        <Panel surface="2" padding="4" radius="2">
            <Stack gap="3">
                <Stack direction="row" align="center" gap="2" wrap>
                    <HeaderLabel size="small" bold uppercase>Page scope</HeaderLabel>
                    <Badge text="Nested" variant="info"/>
                    <Badge text={shortcut}/>
                </Stack>
                <Paragraph size="small" dim>
                    Focus this field and press the shared shortcut. The page action takes precedence over the global
                    action.
                    Mod + J still reaches the global scope.
                </Paragraph>
                <InputLabel label="Page input">
                    <TextInput placeholder="Focus here to activate the page scope"/>
                </InputLabel>
                <Stack direction="row" gap="2" wrap>
                    <Button text="Open isolated modal" icon="menu" variant="primary" onClick={() => setOpen(true)}/>
                </Stack>
                <Modal open={open} onClose={() => setOpen(false)}>
                    <HotkeyScope isolated>
                        <ModalHeader title="Isolated hotkeys" subtitle="Modal scope" icon="info"/>
                        <ModalBody><ModalActions report={report}/></ModalBody>
                        <ModalFooter>
                            <Button text="Close" onClick={() => setOpen(false)}/>
                        </ModalFooter>
                    </HotkeyScope>
                </Modal>
            </Stack>
        </Panel>
    );
};

const GlobalActions = ({report, shortcut}: ActionProps & { shortcut: string }) => {
    useHotkeys("sharedAction", () => report("Global action triggered"), {preventDefault: true});
    useHotkeys("globalOnly", () => report("Global-only action triggered"), {preventDefault: true});

    return (
        <Stack gap="4">
            <Panel surface="2" padding="4" radius="2">
                <Stack gap="3">
                    <Stack direction="row" align="center" gap="2" wrap>
                        <HeaderLabel size="small" bold uppercase>Global scope</HeaderLabel>
                        <Badge text="Root" variant="primary"/>
                        <Badge text={shortcut}/>
                        <Badge text="Mod+KeyJ"/>
                    </Stack>
                    <Paragraph size="small" dim>
                        Focus this field and press the shared shortcut or Mod + J to trigger a global action.
                    </Paragraph>
                    <InputLabel label="Global input">
                        <TextInput placeholder="Focus here to activate the global scope"/>
                    </InputLabel>
                </Stack>
            </Panel>
            <HotkeyScope>
                <PageActions report={report} shortcut={shortcut}/>
            </HotkeyScope>
        </Stack>
    );
};

const HotkeysPlayground = () => {
    const [message, setMessage] = useState("No action yet");
    const {bindings, setBinding} = useHotkeyBindings();
    const shortcut = bindings.sharedAction;

    return (
        <Stack gap="4">
            <Section
                title="Hotkey scopes"
                description="Explore focus-based scope ownership, shortcut conflicts, inherited actions, and isolated modal shortcuts."
                actions={<Badge text="Interactive" variant="primary"/>}
            >
                <Stack gap="3">
                    <HeaderLabel size="small" bold uppercase>Shared shortcut</HeaderLabel>
                    <Paragraph size="small" dim>
                        Change the binding to simulate settings loaded from an external source. Mod is Command on Apple
                        platforms and Ctrl elsewhere.
                    </Paragraph>
                    <InputLabel label="Record shared shortcut">
                        <KeyListener value={shortcut} onChange={(next) => setBinding("sharedAction", next)}/>
                    </InputLabel>
                    <Paragraph size="small" dim>
                        Click the field and press a key with optional modifiers. Escape or Tab cancels recording.
                    </Paragraph>
                    <Divider/>
                    <Stack direction="row" align="center" gap="2" wrap>
                        <Badge text="Last action" variant="info"/>
                        <Paragraph size="small">{message}</Paragraph>
                    </Stack>
                </Stack>
            </Section>
            <Section
                title="Scope playground"
                description="Focus a field in each scope to see which action receives the shortcut."
            >
                <HotkeyScope>
                    <GlobalActions report={setMessage} shortcut={shortcut}/>
                </HotkeyScope>
            </Section>
        </Stack>
    );
};

/** Interactive showcase for nested and isolated hotkey scopes. */
export const HotkeysPage = () => (
    <HotkeyBindingsProvider
        initialBindings={{sharedAction: "Mod+KeyK", globalOnly: "Mod+KeyJ", modalAction: "Mod+KeyK"}}>
        <HotkeysPlayground/>
    </HotkeyBindingsProvider>
);
