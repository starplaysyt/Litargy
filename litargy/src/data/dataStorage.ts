import { orderBy } from "es-toolkit/compat";

type Listener = () => void;

export class DataStorage<TData extends { id: number | string }> {
    private data: Map<TData['id'], TData> = new Map<TData['id'], TData>();
    private dataIds: TData['id'][] = [];

    private listeners: Map<TData['id'], Set<Listener>> = new Map<TData['id'], Set<Listener>>();
    private globalListeners: Set<Listener> = new Set<Listener>();

    private onPost: (newData : TData) => void = () => {};
    private onPut: (data: TData) => void = () => {};
    private onPatch: (id: TData['id'], field: string, value: any) => void = () => {};
    private onDelete: (id: TData['id']) => void = () => {};

    constructor(initialData: TData[] = [],
                onPost?: (newData : TData) => void,
                onPut?: (data: TData) => void,
                onPatch?: (id: TData['id'], field: string, value: any) => void,
                onDelete?: (id: TData['id']) => void,
                ) {

        this.onPost = onPost ? onPost : this.onPost;
        this.onPut = onPut ? onPut : this.onPut;
        this.onPatch = onPatch ? onPatch : this.onPatch;
        this.onDelete = onDelete ? onDelete : this.onDelete;

        this.dataIds = initialData.map((e) => {
            this.data.set(e.id, e);
            return e.id;
        });
    }

    public add = (newData: TData): void => {
        if (this.data.has(newData.id)) {
            throw new Error(`Data with id ${newData.id} already exists`);
        }

        this.dataIds = [...this.dataIds, newData.id];
        this.data.set(newData.id, { ...newData });
        this.onPost(newData);

        this.emitGlobalChange();
    };

    public remove = (id: TData['id']): void => {
        if (!this.data.has(id)) return;

        this.dataIds = this.dataIds.filter((e) => e !== id);
        this.data.delete(id);
        this.listeners.delete(id);
        this.onDelete(id);

        this.emitGlobalChange();
    };

    public has = (id: TData['id']): boolean => {
        return this.data.has(id);
    };

    public update = (data: TData): void => {
        if (!this.data.has(data.id)) return;

        const updatedData: TData = { ...data };
        this.data.set(updatedData.id, updatedData);
        this.onPut(updatedData);

        this.emitRowChange(data.id);
    };

    public updateField = (id: TData['id'], fieldName: string, value: any) : void => {
        if (!this.data.has(id)) return;
        const updatedData: TData = { ...this.data.get(id)! };
        // @ts-ignore
        updatedData[fieldName] = value;
        this.data.set(id, updatedData);
        this.onPatch(id, fieldName, value);

        this.emitRowChange(id)
    }

    public updateById = (id: TData['id'], data: TData): void => {
        if (!this.data.has(id)) return;

        const updatedData: TData = { ...data };
        updatedData.id = id;
        this.data.set(id, updatedData);
        this.onPut(updatedData);

        this.emitRowChange(data.id);
    }

    public sort = (accessor?: (e1: TData) => unknown, order: boolean | "asc" | "desc" = "asc"): void => {
        if (!accessor) {
            this.dataIds = orderBy<TData['id']>(this.dataIds, [], [order]);
            this.emitGlobalChange();
            return;
        }

        this.dataIds = orderBy<TData['id']>(
            this.dataIds,
            [(id) => {
                const item = this.data.get(id);
                return item ? accessor(item) : undefined;
            }],
            [order]
        );
        this.emitGlobalChange();
    };

    public subscribeRow = (id: TData['id'], listener: Listener): (() => void) => {
        if (!this.data.has(id))
            return () => {};

        if (!this.listeners.has(id)) {
            this.listeners.set(id, new Set<Listener>());
        }
        this.listeners.get(id)!.add(listener);

        return () => {
            const currentListeners = this.listeners.get(id);
            if (currentListeners) {
                currentListeners.delete(listener);
                if (currentListeners.size === 0) {
                    this.listeners.delete(id);
                }
            }
        };
    };

    public subscribeGlobal = (listener: Listener): (() => void) => {
        this.globalListeners.add(listener);
        return () =>
            this.globalListeners.delete(listener);
    };

    public getDataSnapshot = (id: TData['id']): TData | undefined => {
        return this.data.get(id);
    };

    public getIdsSnapshot = (): TData['id'][] => {
        return this.dataIds;
    };

    private emitRowChange(id: TData['id']): void {
        this.listeners.get(id)?.forEach((listener) => listener());
    }

    private emitGlobalChange(): void {
        this.globalListeners.forEach((listener) => listener());
    }
}