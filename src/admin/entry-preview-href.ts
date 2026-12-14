import {EntryKind, HOMEPAGE_SLUG} from '@/types/entry';

// Where `/preview` mirrors this entry — see `src/app/[locale]/preview/`.
// Always the default locale: the preview route has no locale switch of its
// own, and the admin form edits both languages on the same page anyway.
export function entryPreviewHref(entry: {kind: EntryKind; slug: string}): string {
    switch (entry.kind) {
        case 'case_study':
            return `/preview/case-studies/${entry.slug}`;
        case 'project':
            return `/preview/projects/${entry.slug}`;
        default:
            return entry.slug === HOMEPAGE_SLUG
                ? '/preview'
                : `/preview/${entry.slug}`;
    }
}
