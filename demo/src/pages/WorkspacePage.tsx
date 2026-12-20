import {useState} from "react";
import {Badge, Button, Divider, HeaderLabel, Panel, Paragraph, ScrollableContainer, Stack} from "litargy";

const sampleChannels = Array.from({length: 28}, (_, index) => ({
    id: `node-${index + 1}`,
    name: `Cluster Node ${String(index + 1).padStart(2, "0")}`,
    status: index % 7 === 0 ? "warning" : index % 11 === 0 ? "danger" : "success",
    region: index % 2 === 0 ? "eu-central" : "us-east"
}));

const sampleEvents = Array.from({length: 40}, (_, index) => ({
    id: index + 1,
    time: `12:${String(index % 60).padStart(2, "0")}:04`,
    message: `Worker heartbeat verified for partition #${index + 101} (latency ${12 + (index % 19)}ms)`
}));

/** Demonstrates a non-scrollable 100%-viewport-height page where only internal ScrollableContainer regions scroll. */
export const WorkspacePage = () => {
    const [selectedId, setSelectedId] = useState(sampleChannels[0].id);
    const selected = sampleChannels.find((c) => c.id === selectedId) ?? sampleChannels[0];

    return (
        <div
            style={{
                flex: 1,
                minHeight: 0,
                display: "flex",
                flexDirection: "column",
                padding: "var(--space-4)",
                gap: "var(--gap-3)",
                overflow: "hidden"
            }}
        >
            <Panel surface="1" padding="3" radius="2">
                <Stack direction="row" align="center" justify="between" wrap gap="2">
                    <Stack direction="row" align="center" gap="2">
                        <HeaderLabel size="md" bold uppercase>
                            Non-Scrollable Split Workspace
                        </HeaderLabel>
                        <Badge text="scrollMode=none" variant="primary"/>
                    </Stack>
                    <Paragraph size="small" dim>
                        Outer AppShell has overflow: hidden; left and right ScrollableContainer panes scroll
                        independently.
                    </Paragraph>
                </Stack>
            </Panel>

            <div
                style={{
                    flex: 1,
                    minHeight: 0,
                    display: "flex",
                    gap: "var(--gap-3)",
                    overflow: "hidden"
                }}
            >
                <Panel
                    surface="1"
                    padding="0"
                    radius="2"
                    overflow="hidden"
                    className="workspace-left-pane"
                >
                    <div
                        style={{
                            width: "28rem",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            minHeight: 0
                        }}
                    >
                        <div
                            style={{
                                padding: "var(--space-3)",
                                borderBottom: "var(--border-width-2) solid var(--comp-border)"
                            }}
                        >
                            <HeaderLabel size="small" bold uppercase>
                                Nodes ({sampleChannels.length})
                            </HeaderLabel>
                        </div>
                        <ScrollableContainer padding="2" gap="1">
                            {sampleChannels.map((channel) => (
                                <Button
                                    key={channel.id}
                                    text={`${channel.name} · ${channel.region}`}
                                    size="1"
                                    kind={channel.id === selectedId ? "primary" : "ghost"}
                                    variant={channel.id === selectedId ? "primary" : "secondary"}
                                    onClick={() => setSelectedId(channel.id)}
                                />
                            ))}
                        </ScrollableContainer>
                    </div>
                </Panel>

                <div style={{flex: 1, minWidth: 0, minHeight: 0, display: "flex"}}>
                    <Panel surface="1" padding="0" radius="2" overflow="hidden" className="workspace-right-pane">
                        <div
                            style={{
                                flex: 1,
                                width: "100%",
                                height: "100%",
                                display: "flex",
                                flexDirection: "column",
                                minHeight: 0
                            }}
                        >
                            <div
                                style={{
                                    padding: "var(--space-3)",
                                    borderBottom: "var(--border-width-2) solid var(--comp-border)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: "var(--gap-2)"
                                }}
                            >
                                <HeaderLabel size="md" bold uppercase>
                                    {selected.name} — Event Stream
                                </HeaderLabel>
                                <Badge
                                    text={selected.status}
                                    variant={
                                        selected.status === "danger"
                                            ? "danger"
                                            : selected.status === "warning"
                                                ? "warning"
                                                : "success"
                                    }
                                />
                            </div>

                            <ScrollableContainer padding="3" gap="2">
                                {sampleEvents.map((event) => (
                                    <Panel key={event.id} surface="2" padding="2" radius="3">
                                        <Stack direction="row" align="center" justify="between" gap="2">
                                            <Paragraph size="small">
                                                [{selected.id}] {event.message}
                                            </Paragraph>
                                            <Paragraph size="small" dim>
                                                {event.time}
                                            </Paragraph>
                                        </Stack>
                                    </Panel>
                                ))}
                            </ScrollableContainer>

                            <Divider/>

                            <div style={{padding: "var(--space-2) var(--space-3)"}}>
                                <Paragraph size="small" dim>
                                    Fixed footer pinned to bottom of parent flex column without outer page scroll.
                                </Paragraph>
                            </div>
                        </div>
                    </Panel>
                </div>
            </div>
        </div>
    );
};
