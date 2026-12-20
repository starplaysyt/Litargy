import {useState} from "react";
import {
  Badge,
  Button,
  ComboBox,
  Divider,
  FormatInput,
  HeaderLabel,
  InputLabel,
  Modal,
  ModalBody,
  ModalFooter,
  type ModalFooterAlign,
  ModalHeader,
  type ModalSize,
  Panel,
  Paragraph,
  Section,
  Stack,
  StagedModal,
  TextInput,
  useModal,
  useModalContext,
  useArrayDataProvider,
  type Variant
} from "litargy";

const modalVariants: Variant[] = [
    "secondary",
    "primary",
    "danger",
    "warning",
    "info",
    "success"
];

const modalSizes: ModalSize[] = ["sm", "md", "lg"];
const footerAligns: ModalFooterAlign[] = ["start", "center", "end", "between"];

const roleItems = [
    {id: "admin", label: "Administrator"},
    {id: "editor", label: "Editor"},
    {id: "viewer", label: "Viewer"},
    {id: "auditor", label: "Security Auditor"}
];

type CreateUserModalProps = {
    open: boolean;
    onOpen?: () => void;
    onClose: () => void;
    onCreated: (summary: string) => void;
};

const CreateUserModal = ({
                             open,
                             onOpen,
                             onClose,
                             onCreated
                         }: CreateUserModalProps) => {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("");
    const roleProvider = useArrayDataProvider(roleItems);

    const handleCreate = () => {
        const label = `${fullName || "Unnamed User"} <${email || "no-email"}> (${role || "no role"})`;
        onCreated(label);
        setFullName("");
        setEmail("");
        setPassword("");
        setRole("");
        onClose();
    };

    return (
        <Modal open={open} onOpen={onOpen} onClose={onClose} size="md" variant="secondary">
            <ModalHeader
                icon="star"
                iconVariant="secondary"
                title="New User"
                subtitle="Create a new system user"
            />
            <ModalBody>
                <Stack gap="4">
                    <InputLabel label="Full Name" tag="required">
                        <TextInput
                            value={fullName}
                            onChange={setFullName}
                            placeholder="Enter full name"
                        />
                    </InputLabel>

                    <InputLabel label="Email" tag="required">
                        <FormatInput
                            value={email}
                            onChange={setEmail}
                            placeholder="user@example.com"
                            pattern={/^[^@\s]+@[^@\s]+\.[^@\s]+$/}
                        />
                    </InputLabel>

                    <InputLabel label="Password" tag="required">
                        <TextInput
                            value={password}
                            onChange={setPassword}
                            placeholder="Minimum 8 characters"
                        />
                    </InputLabel>

                    <InputLabel label="Role" tag="required">
                        <ComboBox
                            dataProvider={roleProvider}
                            getItemText={(item) => item.label}
                            value={role}
                            onChange={setRole}
                            placeholder="Select role..."
                            isInputAllowed={false}
                        />
                    </InputLabel>
                </Stack>
            </ModalBody>
            <ModalFooter align="end">
                <Button text="Cancel" kind="default" onClick={onClose}/>
                <Button
                    text="Create"
                    kind="primary"
                    variant="primary"
                    onClick={handleCreate}
                />
            </ModalFooter>
        </Modal>
    );
};

const LockedModalChildControl = ({
                                     onLog
                                 }: {
    onLog: (msg: string) => void;
}) => {
    const {forceClose, canClose} = useModalContext();

    return (
        <Panel surface="2" padding="3" radius="2">
            <Stack gap="2">
                <Paragraph size="small" dim>
                    canClose is {String(canClose)} — ESC, backdrop click, and the header X button are disabled.
                </Paragraph>
                <Button
                    text="Programmatic forceClose() from child"
                    kind="primary"
                    variant="warning"
                    onClick={() => {
                        onLog("Child invoked forceClose() bypassing canClose=false");
                        forceClose();
                    }}
                />
            </Stack>
        </Panel>
    );
};

/** Showcases Modal, ModalHeader, ModalBody, ModalFooter, useModal, and ModalContext. */
const StoryNotes = () => {
    const [notes, setNotes] = useState("");
    return <InputLabel label="Notes"><TextInput value={notes} onChange={setNotes} placeholder="Navigate away and back"/></InputLabel>;
};

export const ModalsPage = () => {
    const newUserModal = useModal(false);
    const configurableModal = useModal(false);
    const lockedModal = useModal(false);
    const bodyOnlyModal = useModal(false);
    const stagedModal = useModal(false);
    const [storyName, setStoryName] = useState("");
    const [storyMessage, setStoryMessage] = useState("");
    const [storyCanClose, setStoryCanClose] = useState(true);

    const [selectedVariant, setSelectedVariant] = useState<Variant>("primary");
    const [selectedIconVariant, setSelectedIconVariant] = useState<Variant>("primary");
    const [selectedSize, setSelectedSize] = useState<ModalSize>("md");
    const [selectedAlign, setSelectedAlign] = useState<ModalFooterAlign>("end");
    const [showHeader, setShowHeader] = useState(true);
    const [showFooter, setShowFooter] = useState(true);
    const [createdUsers, setCreatedUsers] = useState<string[]>([]);
    const [eventLog, setEventLog] = useState<string[]>([]);

    const appendLog = (entry: string) => {
        const time = new Date().toLocaleTimeString("en-GB", {hour12: false});
        setEventLog((prev) => [`[${time}] ${entry}`, ...prev].slice(0, 8));
    };

    return (
        <Stack gap="5">
            <Section title="Staged Modal"
                     description="Enter advances, Escape goes back, and async validation can reject a transition">
                <Stack direction="row" wrap gap="2">
                    <Button text="Open Staged Modal" kind="primary" onClick={() => {
                        setStoryName("");
                        setStoryMessage("");
                        stagedModal.open();
                    }}/>
                    <Button text={`User closing: ${storyCanClose ? "on" : "off"}`} size="1"
                            onClick={() => setStoryCanClose((value) => !value)}/>
                </Stack>
                {storyMessage && <Paragraph size="small">{storyMessage}</Paragraph>}
                <StagedModal open={stagedModal.isOpen} onClose={stagedModal.close} canClose={storyCanClose}
                             onError={() => setStoryMessage("Stage validation failed.")}
                             onStageComplete={async (_stage, index) => {
                                 await new Promise((resolve) => window.setTimeout(resolve, 400));
                                 if (index === 0 && !storyName.trim()) {
                                     setStoryMessage("Enter a name to continue.");
                                     return false;
                                 }
                                 setStoryMessage("");
                             }}
                             onStoryComplete={async () => {
                                 setStoryMessage(`Completed for ${storyName}.`);
                             }}
                             stages={[
                                 {
                                     id: "name",
                                     title: "Your name",
                                     subtitle: "First stage",
                                     icon: "star",
                                     content: <Stack gap="2"><InputLabel label="Name"><TextInput value={storyName}
                                                                                                 onChange={(value) => {
                                                                                                     setStoryName(value);
                                                                                                     setStoryMessage("");
                                                                                                 }}
                                                                                                 placeholder="Enter a name"/></InputLabel>{storyMessage &&
                                         <Paragraph size="small" variant="danger">{storyMessage}</Paragraph>}</Stack>
                                 },
                                 {
                                     id: "notes",
                                     title: "Notes",
                                     subtitle: "This field is retained when navigating back",
                                     icon: "info",
                                     content: <StoryNotes/>
                                 },
                                 {
                                     id: "review",
                                     title: "Review",
                                     subtitle: "Complete the story",
                                     icon: "star",
                                     content: <Paragraph>Ready to finish for {storyName}.</Paragraph>
                                 }
                             ]}/>
            </Section>
            <Section
                title="Create User Encapsulated Modal"
                description="Encapsulates Modal, ModalHeader, ModalBody (with ComboBox), and ModalFooter"
            >
                <Stack gap="3">
                    <Stack direction="row" wrap align="center" gap="2">
                        <Button
                            icon="star"
                            text="Open New User Modal"
                            kind="primary"
                            variant="primary"
                            onClick={newUserModal.open}
                        />
                        <Badge
                            text={`${createdUsers.length} created`}
                            variant={createdUsers.length > 0 ? "success" : "secondary"}
                        />
                    </Stack>

                    {createdUsers.length > 0 && (
                        <Panel surface="2" padding="3" radius="2">
                            <Stack gap="1">
                                <HeaderLabel size="small" bold uppercase>
                                    Created Users
                                </HeaderLabel>
                                {createdUsers.map((entry, idx) => (
                                    <Paragraph key={idx} size="small">
                                        {entry}
                                    </Paragraph>
                                ))}
                            </Stack>
                        </Panel>
                    )}
                </Stack>

                <CreateUserModal
                    open={newUserModal.isOpen}
                    onOpen={() => appendLog("NewUserModal -> onOpen")}
                    onClose={() => {
                        appendLog("NewUserModal -> onClose");
                        newUserModal.close();
                    }}
                    onCreated={(summary) => {
                        setCreatedUsers((prev) => [summary, ...prev]);
                        appendLog(`NewUserModal -> created: ${summary}`);
                    }}
                />
            </Section>

            <Section
                title="Variants, Sizes, Optional Parts & Footer Align"
                description="Test modal color variant, header icon variant, optional header/footer, and footer button alignment"
            >
                <Stack gap="3">
                    <Stack direction="row" wrap align="center" gap="2">
                        <HeaderLabel size="small" uppercase>
                            Modal Variant:
                        </HeaderLabel>
                        {modalVariants.map((variant) => (
                            <Button
                                key={variant}
                                text={variant}
                                size="1"
                                kind={selectedVariant === variant ? "primary" : "default"}
                                variant={variant}
                                onClick={() => setSelectedVariant(variant)}
                            />
                        ))}
                    </Stack>

                    <Stack direction="row" wrap align="center" gap="2">
                        <HeaderLabel size="small" uppercase>
                            Icon Variant:
                        </HeaderLabel>
                        {(["inherit", ...modalVariants] as Variant[]).map((variant) => (
                            <Button
                                key={variant}
                                text={variant}
                                size="1"
                                kind={selectedIconVariant === variant ? "primary" : "default"}
                                variant={variant === "inherit" ? "secondary" : variant}
                                onClick={() => setSelectedIconVariant(variant)}
                            />
                        ))}
                    </Stack>

                    <Stack direction="row" wrap align="center" gap="2">
                        <HeaderLabel size="small" uppercase>
                            Size:
                        </HeaderLabel>
                        {modalSizes.map((size) => (
                            <Button
                                key={size}
                                text={size.toUpperCase()}
                                size="1"
                                kind={selectedSize === size ? "primary" : "default"}
                                variant={selectedSize === size ? "primary" : "secondary"}
                                onClick={() => setSelectedSize(size)}
                            />
                        ))}

                        <Divider orientation="vertical"/>

                        <HeaderLabel size="small" uppercase>
                            Footer Align:
                        </HeaderLabel>
                        {footerAligns.map((align) => (
                            <Button
                                key={align}
                                text={align}
                                size="1"
                                kind={selectedAlign === align ? "primary" : "default"}
                                variant={selectedAlign === align ? "primary" : "secondary"}
                                onClick={() => setSelectedAlign(align)}
                            />
                        ))}
                    </Stack>

                    <Stack direction="row" wrap align="center" gap="2">
                        <Button
                            text={`Header: ${showHeader ? "On" : "Off"}`}
                            size="1"
                            kind={showHeader ? "primary" : "default"}
                            variant={showHeader ? "info" : "secondary"}
                            onClick={() => setShowHeader((prev) => !prev)}
                        />
                        <Button
                            text={`Footer: ${showFooter ? "On" : "Off"}`}
                            size="1"
                            kind={showFooter ? "primary" : "default"}
                            variant={showFooter ? "info" : "secondary"}
                            onClick={() => setShowFooter((prev) => !prev)}
                        />
                        <Button
                            icon="info"
                            text="Open Configurable Modal"
                            kind="primary"
                            variant={selectedVariant}
                            onClick={configurableModal.open}
                        />
                        <Button
                            text="Open Body-Only Modal"
                            onClick={bodyOnlyModal.open}
                        />
                    </Stack>
                </Stack>

                <Modal
                    open={configurableModal.isOpen}
                    onOpen={() => appendLog(`ConfigurableModal (${selectedVariant}/${selectedSize}) -> onOpen`)}
                    onClose={() => {
                        appendLog("ConfigurableModal -> onClose");
                        configurableModal.close();
                    }}
                    size={selectedSize}
                    variant={selectedVariant}
                >
                    {showHeader && (
                        <ModalHeader
                            icon="info"
                            iconVariant={selectedIconVariant}
                            title={`Modal (${selectedVariant} · ${selectedSize})`}
                            subtitle="Optional subtitle with iconVariant override"
                        />
                    )}
                    <ModalBody>
                        <Stack gap="3">
                            <Paragraph size="base">
                                ModalBody accepts arbitrary Litargy primitives: Panels, Dividers, Inputs, and nested
                                stacks.
                            </Paragraph>
                            <Panel surface="2" padding="3" radius="2">
                                <Paragraph size="small" dim>
                                    Body resets to neutral secondary surface tokens so inner inputs and default buttons
                                    stay legible regardless of the outer Modal variant.
                                </Paragraph>
                            </Panel>
                            <Divider/>
                            <InputLabel label="Quick Note">
                                <TextInput placeholder="Type something..."/>
                            </InputLabel>
                        </Stack>
                    </ModalBody>
                    {showFooter && (
                        <ModalFooter align={selectedAlign}>
                            <Button text="Dismiss" onClick={configurableModal.close}/>
                            <Button
                                text="Confirm"
                                kind="primary"
                                variant={selectedVariant}
                                onClick={configurableModal.close}
                            />
                        </ModalFooter>
                    )}
                </Modal>

                <Modal
                    open={bodyOnlyModal.isOpen}
                    onClose={bodyOnlyModal.close}
                    size="sm"
                    variant="info"
                >
                    <ModalBody>
                        <Stack gap="3">
                            <HeaderLabel size="md" bold uppercase>
                                Body-Only Modal
                            </HeaderLabel>
                            <Paragraph size="base" dim>
                                Both ModalHeader and ModalFooter are completely optional. Press ESC, click backdrop, or
                                click the button below.
                            </Paragraph>
                            <Button
                                text="Close"
                                kind="primary"
                                variant="info"
                                onClick={bodyOnlyModal.close}
                            />
                        </Stack>
                    </ModalBody>
                </Modal>
            </Section>

            <Section
                title="Locked Modal (canClose=false) & Programmatic Lifecycle"
                description="ESC and backdrop are blocked and X button is hidden, while programmatic close still executes"
            >
                <Stack gap="3">
                    <Stack direction="row" wrap align="center" gap="2">
                        <Button
                            icon="warning"
                            text="Open Locked Modal (canClose=false)"
                            kind="primary"
                            variant="warning"
                            onClick={lockedModal.open}
                        />
                        <Button
                            text="External Programmatic Close"
                            disabled={!lockedModal.isOpen}
                            onClick={() => {
                                appendLog("Parent called lockedModal.close()");
                                lockedModal.close();
                            }}
                        />
                    </Stack>

                    <Panel surface="2" padding="3" radius="2">
                        <Stack gap="1">
                            <HeaderLabel size="small" bold uppercase>
                                onOpen / onClose Event Log
                            </HeaderLabel>
                            {eventLog.length === 0 ? (
                                <Paragraph size="small" dim>
                                    Open and close any modal above to inspect lifecycle callbacks.
                                </Paragraph>
                            ) : (
                                eventLog.map((line, index) => (
                                    <Paragraph key={index} size="small">
                                        {line}
                                    </Paragraph>
                                ))
                            )}
                        </Stack>
                    </Panel>
                </Stack>

                <Modal
                    open={lockedModal.isOpen}
                    canClose={false}
                    onOpen={() => appendLog("LockedModal -> onOpen")}
                    onClose={() => {
                        appendLog("LockedModal -> onClose");
                        lockedModal.close();
                    }}
                    size="sm"
                    variant="warning"
                >
                    <ModalHeader
                        icon="warning"
                        title="Mandatory Action"
                        subtitle="canClose={false} hides close button"
                    />
                    <ModalBody>
                        <LockedModalChildControl onLog={appendLog}/>
                    </ModalBody>
                    <ModalFooter align="between">
                        <Button
                            text="Parent close()"
                            onClick={() => {
                                appendLog("Footer called lockedModal.close()");
                                lockedModal.close();
                            }}
                        />
                        <Button
                            text="Accept"
                            kind="primary"
                            variant="warning"
                            onClick={() => {
                                appendLog("Accepted locked modal");
                                lockedModal.close();
                            }}
                        />
                    </ModalFooter>
                </Modal>
            </Section>
        </Stack>
    );
};
