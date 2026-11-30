import React, {Suspense} from 'react';

import {Locale} from '@/types/locale';
import {AdminEditLink} from '@/ui/site/admin-edit-link';
import {ContentMdx} from '@/ui/site/content-mdx';
import {SiteShell} from '@/ui/site/site-shell';

type Props = {
    // Block source (MDX) — the whole page between the header and the footer.
    source: string;
    locale: Locale;
    entryId: number;
};

export function PageStatic({source, locale, entryId}: Props) {
    return (
        <SiteShell
            editSlot={
                <Suspense fallback={null}>
                    <AdminEditLink entryId={entryId} />
                </Suspense>
            }
        >
            <ContentMdx source={source} locale={locale} />
        </SiteShell>
    );
}
