import {useState} from "react";
import {
    Badge,
    Button,
    DateCalendar,
    DateInput,
    DateTimeInput,
    Grid,
    HeaderLabel,
    InputLabel,
    Panel,
    Paragraph,
    Section,
    Stack,
    TimeInput,
    TimeSelector,
    type Variant
} from "litargy";

const variants: Variant[] = [
    "inherit",
    "primary",
    "secondary",
    "danger",
    "warning",
    "info",
    "success"
];

/** Showcases DateInput, TimeInput, DateTimeInput, standalone DateCalendar, and TimeSelector with min/max bounds. */
export const DateTimePage = () => {
    const [unboundedDate, setUnboundedDate] = useState("2026-12-10");
    const [minOnlyDate, setMinOnlyDate] = useState("");
    const [maxOnlyDate, setMaxOnlyDate] = useState("");
    const [boundedDate, setBoundedDate] = useState("2026-12-15");

    const [unboundedTime, setUnboundedTime] = useState("14:30");
    const [boundedTime, setBoundedTime] = useState("10:45");
    const [secondsTime, setSecondsTime] = useState("09:15:30");

    const [dateTimeVal, setDateTimeVal] = useState("2026-12-15T14:30");
    const [dateTimeSecondsVal, setDateTimeSecondsVal] = useState("2026-12-10T11:00:00");
    const [pickerOnlyVal, setPickerOnlyVal] = useState("");

    const [standaloneDate, setStandaloneDate] = useState("2026-12-10");
    const [standaloneTime, setStandaloneTime] = useState("12:00");
    const [leaveLog, setLeaveLog] = useState<string[]>([]);

    const pushLog = (label: string, value: string) => {
        setLeaveLog((prev) => [`${label}: "${value}"`, ...prev].slice(0, 6));
    };

    return (
        <Stack gap="5">
            <Section
                title="DateInput (No Bounds / Min Only / Max Only / Both Bounds)"
                description="ISO YYYY-MM-DD strings, manual typing with onLeave clamping, and 3-view DateCalendar popup"
            >
                <Grid columns={2} gap="4">
                    <InputLabel label="Unbounded Date">
                        <DateInput
                            value={unboundedDate}
                            onChange={setUnboundedDate}
                            onLeave={(val) => pushLog("Unbounded Date", val)}
                        />
                    </InputLabel>

                    <InputLabel label="Min Only (>= 2026-12-05)">
                        <DateInput
                            value={minOnlyDate}
                            minDate="2026-12-05"
                            onChange={setMinOnlyDate}
                            onLeave={(val) => pushLog("Min-Only Date", val)}
                        />
                    </InputLabel>

                    <InputLabel label="Max Only (<= 2026-12-24)">
                        <DateInput
                            value={maxOnlyDate}
                            maxDate="2026-12-24"
                            onChange={setMaxOnlyDate}
                            onLeave={(val) => pushLog("Max-Only Date", val)}
                        />
                    </InputLabel>

                    <InputLabel label="Bounded (2026-12-05 .. 2026-12-20)" tag="required">
                        <DateInput
                            value={boundedDate}
                            minDate="2026-12-05"
                            maxDate="2026-12-20"
                            variant="primary"
                            onChange={setBoundedDate}
                            onLeave={(val) => pushLog("Bounded Date", val)}
                        />
                    </InputLabel>
                </Grid>
            </Section>

            <Section
                title="TimeInput (Scrollable Columns + Bounds + Optional Seconds)"
                description="ISO HH:mm / HH:mm:ss strings, auto-close once hour & minute (and second) are picked"
            >
                <Grid columns={3} gap="4">
                    <InputLabel label="Unbounded Time">
                        <TimeInput
                            value={unboundedTime}
                            onChange={setUnboundedTime}
                            onLeave={(val) => pushLog("Unbounded Time", val)}
                        />
                    </InputLabel>

                    <InputLabel label="Bounded (09:30 .. 18:15)">
                        <TimeInput
                            value={boundedTime}
                            minTime="09:30"
                            maxTime="18:15"
                            variant="info"
                            onChange={setBoundedTime}
                            onLeave={(val) => pushLog("Bounded Time", val)}
                        />
                    </InputLabel>

                    <InputLabel label="With Seconds (08:00:00 .. 16:30:45)">
                        <TimeInput
                            value={secondsTime}
                            minTime="08:00:00"
                            maxTime="16:30:45"
                            showSeconds
                            variant="success"
                            onChange={setSecondsTime}
                            onLeave={(val) => pushLog("Seconds Time", val)}
                        />
                    </InputLabel>
                </Grid>
            </Section>

            <Section
                title="DateTimeInput (Combined DateCalendar + TimeSelector)"
                description="Dynamically constrains time bounds on boundary min/max dates and auto-closes once both date and time are picked"
            >
                <Grid columns={2} gap="4">
                    <InputLabel label="Bounded DateTime (2026-12-10T09:30 .. 2026-12-20T18:15)" tag="required">
                        <DateTimeInput
                            value={dateTimeVal}
                            minDateTime="2026-12-10T09:30"
                            maxDateTime="2026-12-20T18:15"
                            variant="primary"
                            onChange={setDateTimeVal}
                            onLeave={(val) => pushLog("Bounded DateTime", val)}
                        />
                    </InputLabel>

                    <InputLabel label="DateTime With Seconds (minuteStep=5)">
                        <DateTimeInput
                            value={dateTimeSecondsVal}
                            showSeconds
                            minuteStep={5}
                            onChange={setDateTimeSecondsVal}
                            onLeave={(val) => pushLog("DateTime Seconds", val)}
                        />
                    </InputLabel>

                    <InputLabel label="Picker-Only (isInputAllowed=false)">
                        <DateTimeInput
                            value={pickerOnlyVal}
                            isInputAllowed={false}
                            placeholder="Click to pick date & time..."
                            onChange={setPickerOnlyVal}
                            onLeave={(val) => pushLog("Picker-Only DateTime", val)}
                        />
                    </InputLabel>

                    <InputLabel label="Disabled & ReadOnly States">
                        <Stack direction="row" gap="2">
                            <DateInput value="2026-12-10" disabled/>
                            <TimeInput value="12:00" readOnly/>
                        </Stack>
                    </InputLabel>
                </Grid>
            </Section>

            <Section
                title="Standalone Decomposed Components (DateCalendar & TimeSelector)"
                description="Reusable directly inside panels or custom modal dialogs"
            >
                <Stack direction="row" wrap align="start" gap="4">
                    <Stack gap="2">
                        <Stack direction="row" align="center" gap="2">
                            <HeaderLabel size="small" bold uppercase>
                                DateCalendar
                            </HeaderLabel>
                            <Badge text={standaloneDate} variant="primary"/>
                        </Stack>
                        <DateCalendar
                            value={standaloneDate}
                            minDate="2026-01-10"
                            maxDate="2027-06-20"
                            onSelect={setStandaloneDate}
                        />
                    </Stack>

                    <Stack gap="2">
                        <Stack direction="row" align="center" gap="2">
                            <HeaderLabel size="small" bold uppercase>
                                TimeSelector
                            </HeaderLabel>
                            <Badge text={standaloneTime} variant="info"/>
                        </Stack>
                        <TimeSelector
                            value={standaloneTime}
                            minTime="06:15"
                            maxTime="22:45"
                            onSelect={(time) => setStandaloneTime(time)}
                        />
                    </Stack>

                    <Panel surface="2" padding="3" radius="2">
                        <Stack gap="2">
                            <Stack direction="row" align="center" justify="between" gap="2">
                                <HeaderLabel size="small" bold uppercase>
                                    onLeave Event Log
                                </HeaderLabel>
                                <Button text="Clear" size="1" kind="ghost" onClick={() => setLeaveLog([])}/>
                            </Stack>
                            {leaveLog.length === 0 ? (
                                <Paragraph size="small" dim>
                                    Type or pick a date/time and blur to inspect normalized ISO outputs.
                                </Paragraph>
                            ) : (
                                leaveLog.map((entry, idx) => (
                                    <Paragraph key={idx} size="small">
                                        {entry}
                                    </Paragraph>
                                ))
                            )}
                        </Stack>
                    </Panel>
                </Stack>
            </Section>

            <Section title="Variants" description="Variant inheritance across DateInput & TimeInput">
                <Grid columns={3} gap="3">
                    {variants.map((variant) => (
                        <InputLabel key={variant} label={variant}>
                            <DateInput defaultValue="2026-12-10" variant={variant}/>
                        </InputLabel>
                    ))}
                </Grid>
            </Section>
        </Stack>
    );
};
