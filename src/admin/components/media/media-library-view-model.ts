// Immutable add/remove on the set of asset keys being moved, for setState.
export function withMovingKey(keys: ReadonlySet<string>, key: string) {
    return new Set(keys).add(key);
}

export function withoutMovingKey(keys: ReadonlySet<string>, key: string) {
    const next = new Set(keys);
    next.delete(key);
    return next;
}
