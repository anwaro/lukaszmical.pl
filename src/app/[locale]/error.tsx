'use client';

import React from 'react';

import {useTranslations} from 'next-intl';

import {Logo} from '@/ui/site/logo';
import {buttonClass} from '@/ui/site/site-parts';
import {StatusPage} from '@/ui/site/status-page';

import {Link} from '@/navigation';

type Props = {
    error: Error & {digest?: string};
    reset: () => void;
};

export default function Error({error, reset}: Props) {
    const common = useTranslations('common');
    const t = useTranslations('errors.serverError');

    React.useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="mx-auto w-full max-w-310 px-[clamp(20px,5vw,60px)] leading-[1.6]">
            <Link
                href="/"
                className="inline-flex items-center gap-3.5 py-6 font-term text-sm font-bold hover:text-accent"
            >
                <Logo label={common('logoAlt')} />
                <span>{common('brand')}</span>
            </Link>
            <StatusPage
                code="500"
                command={t('command')}
                output={t('output')}
                description={t('description')}
            >
                <button type="button" onClick={reset} className={buttonClass.primary}>
                    {t('retry')}
                </button>
                <Link href="/" className={buttonClass.secondary}>
                    {t('cta')}
                </Link>
            </StatusPage>
        </div>
    );
}
