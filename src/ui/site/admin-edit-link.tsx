import NextLink from 'next/link';
import {getTranslations} from 'next-intl/server';

import {isLoggedIn} from '@/utils/auth/auth';

type Props = {
    entryId: number;
};

// Reads the session cookie itself, so the page around it stays cacheable —
// always render this wrapped in <Suspense>, never awaited inline.
export async function AdminEditLink({entryId}: Props) {
    if (!(await isLoggedIn())) {
        return null;
    }

    const t = await getTranslations('common');

    return (
        <NextLink
            href={`/admin/entries/${entryId}`}
            className="py-3 text-accent hover:text-fg"
        >
            {t('editPage')}
        </NextLink>
    );
}
