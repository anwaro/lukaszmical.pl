import type {Metadata} from 'next';

import React from 'react';

import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';

import {Locale} from '@/types/locale';
import {JsonLd} from '@/ui/components/seo/json-ld';
import {PageStatic} from '@/ui/pages/static/static-page';
import {personJsonLd} from '@/utils/seo';

import {HomepagePageService} from './homepage-page-service';

type Props = {
    params: Promise<{locale: Locale}>;
};

const service = new HomepagePageService();

// If the homepage entry is ever a draft (mid-edit, or unpublished by
// mistake), `resolveEntryVisibility` reaches the cookie read in its draft
// branch. Unlike the other entry routes this one has no slug to fall back
// on as "unenumerated" — both locales are always statically listed — so
// without this, that cookie read breaks the build outright instead of just
// falling back to a per-request render.
export const instant = false;

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    return service.getMetadata(locale);
}

export default async function Page({params}: Props) {
    const {locale} = await params;
    setRequestLocale(locale);

    const page = await service.getVisibleEntry(locale);

    if (!page) {
        notFound();
    }

    return (
        <>
            <JsonLd data={personJsonLd()} />
            <PageStatic source={page.content} locale={locale} entryId={page.id} />
        </>
    );
}
