import {auth} from '@/utils/auth/auth';

// Mirrors the public entry routes one level down (`/preview`, `/preview/:slug`,
// `/preview/case-studies/:slug`, `/preview/projects/:slug`), but renders an
// entry whatever its published state — the only place left where a draft can
// be viewed. Gated here, once, instead of per page: the session cookie read in
// `auth()` already makes this whole subtree dynamic, so there is nothing left
// to optimize by pushing the check further down.
export const dynamic = 'force-dynamic';

export default async function PreviewLayout({children}: PWC) {
    await auth();

    return children;
}
