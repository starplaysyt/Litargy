import {useEffect, useMemo, useState} from "react";
import {
    Badge,
    Button,
    createFullDataProvider,
    createPagedDataProvider,
    Paragraph,
    Section,
    Stack,
    TextInput,
    useArrayDataProvider,
    useDataProvider,
    type DataProvider,
    type PagedDataProvider
} from "litargy";

type DirectoryEntry = {
    id: number;
    name: string;
    team: string;
};

const directory: readonly DirectoryEntry[] = [
    {id: 1, name: "Ada Lovelace", team: "Platform"},
    {id: 2, name: "Alan Turing", team: "Research"},
    {id: 3, name: "Grace Hopper", team: "Platform"},
    {id: 4, name: "Katherine Johnson", team: "Research"},
    {id: 5, name: "Edsger Dijkstra", team: "Infrastructure"},
    {id: 6, name: "Margaret Hamilton", team: "Platform"},
    {id: 7, name: "Donald Knuth", team: "Research"},
    {id: 8, name: "Frances Allen", team: "Infrastructure"},
    {id: 9, name: "Tim Berners-Lee", team: "Platform"},
    {id: 10, name: "Barbara Liskov", team: "Research"},
    {id: 11, name: "Leslie Lamport", team: "Infrastructure"},
    {id: 12, name: "Radia Perlman", team: "Platform"}
];

const delay = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

type DataListProps<TItem> = {
    provider: DataProvider<readonly TItem[]>;
    getLabel: (item: TItem) => string;
};

const DataList = <TItem,>({provider, getLabel}: DataListProps<TItem>) => {
    const snapshot = useDataProvider(provider);
    const statusVariant = snapshot.status === "error"
        ? "danger"
        : snapshot.status === "success" ? "success" : "info";

    return (
        <Stack gap="2">
            <Badge text={snapshot.status} variant={statusVariant}/>
            {snapshot.error && <Paragraph size="small">{snapshot.error.message}</Paragraph>}
            {snapshot.data === undefined && snapshot.status !== "loading" && (
                <Paragraph size="small" dim>No data has been loaded.</Paragraph>
            )}
            {snapshot.data?.length === 0 && snapshot.status === "success" && (
                <Paragraph size="small" dim>The source returned no records.</Paragraph>
            )}
            {snapshot.data?.map((item, index) => (
                <Paragraph key={`${getLabel(item)}-${index}`} size="small">{getLabel(item)}</Paragraph>
            ))}
        </Stack>
    );
};

type PagedDirectoryProps = {
    provider: PagedDataProvider<DirectoryEntry, string>;
};

const PagedDirectory = ({provider}: PagedDirectoryProps) => {
    const snapshot = useDataProvider(provider);
    const data = snapshot.data;
    const statusVariant = snapshot.status === "error"
        ? "danger"
        : snapshot.status === "success" ? "success" : "info";

    return (
        <Stack gap="2">
            <Stack direction="row" align="center" gap="2" wrap>
                <Badge text={snapshot.status} variant={statusVariant}/>
                <Badge text={`Loaded ${data?.items.length ?? 0}`}/>
                <Badge text={`Total ${data?.total ?? "—"}`} variant="info"/>
                {data?.hasMore && <Badge text="More available" variant="warning"/>}
            </Stack>
            {snapshot.error && <Paragraph size="small">{snapshot.error.message}</Paragraph>}
            {data?.items.length === 0 && snapshot.status === "success" && (
                <Paragraph size="small" dim>No matching records.</Paragraph>
            )}
            {data?.items.map((entry) => (
                <Paragraph key={entry.id} size="small">{entry.name} — {entry.team}</Paragraph>
            ))}
            <Stack direction="row" gap="2" wrap>
                <Button
                    text={data?.isLoadingMore ? "Loading next page" : "Load next page"}
                    disabled={snapshot.status === "loading" || !data?.hasMore || data.isLoadingMore}
                    onClick={() => {
                        void provider.loadMore().catch(() => undefined);
                    }}
                />
                <Button
                    text="Refresh and clear all cached pages"
                    kind="ghost"
                    disabled={snapshot.status === "loading"}
                    onClick={() => {
                        void provider.refresh().catch(() => undefined);
                    }}
                />
            </Stack>
        </Stack>
    );
};

/** Interactive showcase for full, cursor-paged, and parent-owned data providers. */
export const DataProvidersPage = () => {
    const [fullLoadCount, setFullLoadCount] = useState(0);
    const fullProvider = useMemo(() => createFullDataProvider(async () => {
        await delay(450);
        setFullLoadCount((current) => current + 1);
        return directory.slice(0, 6);
    }), []);

    const [query, setQuery] = useState("");
    const pagedProvider = useMemo(() => createPagedDataProvider<DirectoryEntry, string, number>({
        pageSize: 4,
        getQueryKey: (value) => value.trim().toLowerCase(),
        fetchPage: async ({query: currentQuery, cursor, limit}) => {
            await delay(350);
            const normalizedQuery = currentQuery.trim().toLowerCase();
            const filtered = directory.filter((entry) =>
                `${entry.name} ${entry.team}`.toLowerCase().includes(normalizedQuery)
            );
            const start = cursor ?? 0;
            const items = filtered.slice(start, start + limit);
            const nextCursor = start + items.length < filtered.length ? start + items.length : null;
            return {items, nextCursor, total: filtered.length};
        }
    }), []);

    useEffect(() => {
        void pagedProvider.load(query).catch(() => undefined);
    }, [pagedProvider, query]);

    const [localItems, setLocalItems] = useState<readonly string[]>(["First value", "Second value"]);
    const arrayProvider = useArrayDataProvider(localItems);

    return (
        <Stack gap="4">
            <Section
                title="Full data provider"
                description="The callback runs on the first load. Successful data is cached for this provider instance."
            >
                <Stack gap="3">
                    <Stack direction="row" align="center" gap="2" wrap>
                        <Button
                            text="Load full dataset"
                            onClick={() => {
                                void fullProvider.load().catch(() => undefined);
                            }}
                        />
                        <Badge text={`Successful loads: ${fullLoadCount}`}/>
                    </Stack>
                    <DataList
                        provider={fullProvider}
                        getLabel={(entry) => `${entry.name} — ${entry.team}`}
                    />
                </Stack>
            </Section>

            <Section
                title="Cursor-paged provider"
                description="Search switches the active query. Pages are cached by query key and cursor, then accumulated for the consumer."
            >
                <Stack gap="3">
                    <TextInput
                        value={query}
                        placeholder="Search name or team"
                        onChange={setQuery}
                    />
                    <PagedDirectory provider={pagedProvider}/>
                </Stack>
            </Section>

            <Section
                title="Parent-owned array provider"
                description="The hook exposes the current readonly array reference without cloning it. Replacing the parent array updates the consumer."
            >
                <Stack gap="3">
                    <Button
                        text="Append a parent-owned value"
                        onClick={() => setLocalItems((current) => [...current, `Value ${current.length + 1}`])}
                    />
                    <DataList provider={arrayProvider} getLabel={(item) => item}/>
                </Stack>
            </Section>
        </Stack>
    );
};
