import {LocalizedEntry} from '@/types/entry';

// The single rule for who may see an entry on the public site: published
// entries are public, drafts are not — not even to a logged-in admin. A
// draft stays visible to the admin only through the `/preview` mirror
// routes, whose page services skip this check entirely rather than reading
// the session cookie on this request path — that cookie read had no
// Suspense boundary around it, so it forced every entry route to render
// dynamically instead of being served from the static cache.
export function resolveEntryVisibility(
    entry: LocalizedEntry | null,
): LocalizedEntry | null {
    return entry?.published ? entry : null;
}
