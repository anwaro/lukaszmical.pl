import type {Metadata} from 'next';

import {getTranslations} from 'next-intl/server';

import {buttonClass} from '@/ui/site/site-parts';
import {SiteShell} from '@/ui/site/site-shell';
import {StatusPage} from '@/ui/site/status-page';

import {Link} from '@/navigation';

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations('errors.notFound');
    return {title: t('title'), robots: {index: false, follow: false}};
}

export default async function NotFound() {
    const t = await getTranslations('errors.notFound');

    return (
        <SiteShell>
            <StatusPage
                code="404"
                command={t('command')}
                output={t('output')}
                description={t('description')}
            >
                <Link href="/" className={buttonClass.primary}>
                    {t('cta')}
                </Link>
            </StatusPage>
        </SiteShell>
    );
}
