import {baseName} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

export type MediaSort =
    'newest' | 'oldest' | 'name-asc' | 'name-desc' | 'size-desc' | 'size-asc';

export const MEDIA_SORT_OPTIONS: {value: MediaSort; label: string}[] = [
    {value: 'newest', label: 'Najnowsze'},
    {value: 'oldest', label: 'Najstarsze'},
    {value: 'name-asc', label: 'Nazwa A–Z'},
    {value: 'name-desc', label: 'Nazwa Z–A'},
    {value: 'size-desc', label: 'Największe'},
    {value: 'size-asc', label: 'Najmniejsze'},
];

export const DEFAULT_MEDIA_SORT: MediaSort = 'newest';

const STORAGE_KEY = 'admin-media-sort';

export function parseMediaSort(value: string | null | undefined): MediaSort {
    return (
        MEDIA_SORT_OPTIONS.find((option) => option.value === value)?.value ??
        DEFAULT_MEDIA_SORT
    );
}

// The name to sort by: the file name without the random prefix the upload
// adds (`k3j9a-hero.jpg` sorts as `hero.jpg`).
export function sortableName(key: string): string {
    return baseName(key).replace(/^[a-z0-9]{1,12}-/, '');
}

const nameCollator = new Intl.Collator('pl', {numeric: true, sensitivity: 'base'});

export function sortAssets(assets: MediaAsset[], sort: MediaSort): MediaAsset[] {
    const byName = (a: MediaAsset, b: MediaAsset) =>
        nameCollator.compare(sortableName(a.key), sortableName(b.key));
    const byDate = (a: MediaAsset, b: MediaAsset) =>
        a.lastModified.localeCompare(b.lastModified);
    const compare: Record<MediaSort, (a: MediaAsset, b: MediaAsset) => number> = {
        newest: (a, b) => byDate(b, a),
        oldest: byDate,
        'name-asc': byName,
        'name-desc': (a, b) => byName(b, a),
        'size-desc': (a, b) => b.size - a.size,
        'size-asc': (a, b) => a.size - b.size,
    };
    return [...assets].sort(compare[sort]);
}

// The chosen order is a per-browser convenience: kept in localStorage when
// it's available, in memory otherwise. A tiny external store, read with
// `useSyncExternalStore` so the server render (no storage) stays the default.
const listeners = new Set<() => void>();
let memorySort: MediaSort | null = null;

export function subscribeMediaSort(listener: () => void): () => void {
    listeners.add(listener);
    window.addEventListener('storage', listener);
    return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', listener);
    };
}

export function readMediaSort(): MediaSort {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return parseMediaSort(stored);
        }
    } catch {
        // Storage blocked: fall back to the in-memory choice.
    }
    return memorySort ?? DEFAULT_MEDIA_SORT;
}

export function serverMediaSort(): MediaSort {
    return DEFAULT_MEDIA_SORT;
}

export function writeMediaSort(sort: MediaSort): void {
    memorySort = sort;
    try {
        window.localStorage.setItem(STORAGE_KEY, sort);
    } catch {
        // Storage blocked: the in-memory choice is enough for this visit.
    }
    listeners.forEach((listener) => listener());
}
