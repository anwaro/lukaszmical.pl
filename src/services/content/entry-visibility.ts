import {isLoggedIn} from '@/utils/auth/auth';
import {LocalizedEntry} from '@/types/entry';

// The single rule for who may see an entry: published entries are public,
// drafts are visible to the logged-in admin only. Centralized here so every
// route renders this rule the same way — a caller that fetches an entry and
// skips this check leaves a draft public.
//
// The session cookie is read only on the draft branch: a published entry
// never touches it, so pages that only ever render published content stay
// free of request-bound APIs and can be cached (the admin edit link is a
// separate, Suspense-isolated check — see `AdminEditLink`).
export async function resolveEntryVisibility(
    entry: LocalizedEntry | null,
): Promise<LocalizedEntry | null> {
    if (!entry) {
        return null;
    }

    if (entry.published) {
        return entry;
    }

    return (await isLoggedIn()) ? entry : null;
}
