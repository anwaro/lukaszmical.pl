import type {Metadata} from 'next';

import React from 'react';

import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';

import {Locale} from '@/types/locale';
import {PageStatic} from '@/ui/pages/static/static-page';

import {StaticPageService} from './static-page-service';

type Props = {
    params: Promise<{
        locale: Locale;
        slug: string;
    }>;
};

// There's no `generateStaticParams` for `slug`, so this is a dynamic segment
// without enumerated params: Next always renders it as a prerendered shell
// around a per-request content hole (same as `/admin/entries/[id]`, the
// existing dynamic-id route). `instant = false` lets that content hole do a
// request-time DB read instead of erroring the build. The read itself still
// goes through `EntryStore`'s cache, so repeat views of the same slug are
// cheap even though the route can't be a plain static page.
export const instant = false;

const service = new StaticPageService();

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {slug, locale} = await params;
    return service.getMetadata(slug, locale);
}

export default async function Page({params}: Props) {
    const {slug, locale} = await params;
    setRequestLocale(locale);

    const page = await service.getVisibleEntry(slug, locale);

    if (!page) {
        notFound();
    }

    return <PageStatic source={page.content} locale={locale} entryId={page.id} />;
}
