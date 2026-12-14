import {cacheTag} from 'next/cache';

import {EntryKind, EntryListItem, LocalizedEntry} from '@/types/entry';
import {Locale} from '@/types/locale';

import {CONTENT_TAG} from './content-store';
import {EntryListFilter, EntryRepository} from './repository-entry';

// Cached reads of entries for the public site, shared across requests and
// expired by every admin write through CONTENT_TAG. Without it each page view
// (a language switch included) queries the database again. Drafts are cached
// too — the public routes filter them out via `resolveEntryVisibility`; the
// `/preview` routes read the same cache to show them to the admin.

async function getCachedLocalized(
    kind: EntryKind,
    slug: string,
    locale: Locale,
): Promise<LocalizedEntry | null> {
    'use cache';
    cacheTag(CONTENT_TAG);
    return new EntryRepository().getLocalized(kind, slug, locale);
}

async function getCachedList(
    locale: Locale,
    filter: EntryListFilter,
): Promise<EntryListItem[]> {
    'use cache';
    cacheTag(CONTENT_TAG);
    return new EntryRepository().list(locale, filter);
}

export function getLocalizedEntry(
    kind: EntryKind,
    slug: string,
    locale: Locale,
): Promise<LocalizedEntry | null> {
    return getCachedLocalized(kind, slug, locale);
}

export function listEntries(
    locale: Locale,
    filter: EntryListFilter,
): Promise<EntryListItem[]> {
    // Normalized so `{featured: undefined}` and `{}` share one cache entry.
    return getCachedList(locale, {
        kind: filter.kind,
        featured: Boolean(filter.featured),
    });
}
