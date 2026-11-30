import type {Metadata} from 'next';

import React from 'react';

import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';

import {PLACEHOLDER_SLUG, toSlugParams} from '@/services/content/static-params';
import {Locale} from '@/types/locale';
import {PageCaseStudy} from '@/ui/pages/case-study/case-study';
import {JsonLd} from '@/ui/components/seo/json-ld';

import {CaseStudyPageService} from './case-study-page-service';

type Props = {
    params: Promise<{
        locale: Locale;
        slug: string;
    }>;
};

const service = new CaseStudyPageService();

// A slug outside the list below (a new case study since the last build, a
// draft, a typo) still renders on demand — `dynamicParams` defaults to
// `true`. That fallback render can reach the cookie read in
// `resolveEntryVisibility`'s draft branch, which Next otherwise refuses to
// serve from an unenumerated dynamic segment; `instant = false` allows it.
export const instant = false;

// Prerenders every published case study for both locales. `toSlugParams`
// falls back to a placeholder when there are none yet — Cache Components
// won't build a route whose generateStaticParams returns an empty array.
export async function generateStaticParams({
    params,
}: {
    params: {locale: string};
}) {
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

    const caseStudy = await service.getVisibleEntry(slug, locale);

    if (!caseStudy) {
        notFound();
    }

    const {position, next} = await service.getPositionAndNext(caseStudy, locale);

    return (
        <>
            <JsonLd data={service.getJsonLd(caseStudy, slug, locale)} />
            <PageCaseStudy caseStudy={caseStudy} position={position} next={next} />
        </>
    );
}
