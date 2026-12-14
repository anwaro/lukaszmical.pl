import {auth} from '@/utils/auth/auth';

// Mirrors the public entry routes one level down (`/preview`, `/preview/:slug`,
// `/preview/case-studies/:slug`, `/preview/projects/:slug`), but renders an
// entry whatever its published state — the only place left where a draft can
// be viewed. Gated here, once, instead of per page.
//
// `dynamic = 'force-dynamic'` is rejected outright under `cacheComponents`;
// `auth()`'s cookie read with no Suspense boundary around it is the kind of
// dynamic access Next otherwise refuses to serve from an unenumerated route —
// `instant = false` is what permits it (the same lever the old draft branch
// of `resolveEntryVisibility` relied on before it moved here).
export const instant = false;

export default async function PreviewLayout({children}: PWC) {
    await auth();

    return children;
}
