import type {Metadata} from 'next';

import React from 'react';

import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';

import {PLACEHOLDER_SLUG, toSlugParams} from '@/services/content/static-params';
import {Locale} from '@/types/locale';
import {JsonLd} from '@/ui/components/seo/json-ld';
import {ProjectIframe} from '@/ui/pages/project/iframe/project-iframe';
import {ProjectPage} from '@/ui/pages/project/project-page';

import {ProjectPageService} from './project-page-service';

type Props = {
    params: Promise<{
        locale: Locale;
        slug: string;
    }>;
};

const service = new ProjectPageService();

// A slug outside the list below (a new project since the last build, a
// draft, a typo) still renders on demand — `dynamicParams` defaults to
// `true`. That fallback render can reach the cookie read in
// `resolveEntryVisibility`'s draft branch, which Next otherwise refuses to
// serve from an unenumerated dynamic segment; `instant = false` allows it.
export const instant = false;

// Prerenders every published project for both locales. `toSlugParams`
// falls back to a placeholder when there are none yet — Cache Components
// won't build a route whose generateStaticParams returns an empty array.
export async function generateStaticParams({params}: {params: {locale: string}}) {
    const slugs = await service.getStaticSlugs(params.locale as Locale);
    return toSlugParams(slugs);
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {slug, locale} = await params;
    return service.getMetadata(slug, locale);
}

export default async function Page({params}: Props) {
    const {slug, locale} = await params;

    if (slug === PLACEHOLDER_SLUG) {
        notFound();
    }

    setRequestLocale(locale);

    const resolution = await service.resolve(slug, locale);

    if (resolution.presentation === 'article') {
        return (
            <>
                <JsonLd data={resolution.jsonLd} />
                <ProjectPage
                    project={resolution.project}
                    others={resolution.others}
                />
            </>
        );
    }

    return (
        <>
            <JsonLd data={resolution.jsonLd} />
            <ProjectIframe html={resolution.html} />
        </>
    );
}
