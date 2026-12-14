import React from 'react';

import {cacheLife} from 'next/cache';
import {getTranslations} from 'next-intl/server';
import {clsx} from 'clsx';

import {LocaleSwitch} from './locale-switch';
import {Logo} from './logo';

import {Link} from '@/navigation';

// `new Date()` is an "unstable" value Cache Components refuses to bake into a
// prerender — cache it instead, it only needs to change once a year.
async function currentYear(): Promise<number> {
    'use cache';
    cacheLife('days');
    return new Date().getFullYear();
}

type Section = 'caseStudies' | 'projects';

type Props = PWC<{
    active?: Section;
    // Suspense-wrapped <AdminEditLink>, kept dynamic so the rest of the shell
    // can stay cached — see `AdminEditLink`.
    editSlot?: React.ReactNode;
}>;

export async function SiteShell({children, active, editSlot}: Props) {
    const t = await getTranslations('common');

    const nav: {href: string; label: string; section?: Section}[] = [
        {href: '/case-studies', label: t('nav.caseStudies'), section: 'caseStudies'},
        {href: '/projects', label: t('nav.projects'), section: 'projects'},
        {href: '/#o-mnie', label: t('nav.about')},
        {href: '/#kontakt', label: t('nav.contact')},
    ];

    const links = [
        {href: t.raw('footer.githubUrl'), label: t('footer.github')},
        {href: t.raw('footer.linkedinUrl'), label: t('footer.linkedin')},
        {href: t.raw('footer.cvUrl'), label: t('footer.cv')},
    ].filter((link): link is {href: string; label: string} => Boolean(link.href));

    return (
        <div className="mx-auto w-full max-w-310 px-[clamp(20px,5vw,60px)] leading-[1.6]">
            <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 font-term text-sm">
                <Link
                    href="/"
                    className="inline-flex items-center gap-3.5 font-bold hover:text-accent"
                >
                    <Logo label={t('logoAlt')} />
                    <span>{t('brand')}</span>
                </Link>
                <nav aria-label={t('nav.label')} className="flex flex-wrap gap-x-7 gap-y-1">
                    {nav.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={
                                item.section && item.section === active
                                    ? 'page'
                                    : undefined
                            }
                            className={clsx(
                                'py-3 hover:text-accent',
                                item.section &&
                                    item.section === active &&
                                    'text-accent',
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                    <LocaleSwitch />
                    {editSlot}
                </nav>
            </header>

            <main>{children}</main>

            <footer className="flex flex-wrap justify-between gap-x-8 gap-y-2 pt-7 pb-9 font-term text-[13px] text-muted">
                <span>{t('footer.copyright', {year: await currentYear()})}</span>
                <span className="flex flex-wrap gap-x-7 gap-y-1">
                    {links.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                            className="py-3 text-fg hover:text-accent"
                        >
                            {link.label}
                        </a>
                    ))}
                </span>
            </footer>
        </div>
    );
}
