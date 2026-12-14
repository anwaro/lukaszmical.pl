import type {Metadata} from 'next';

import React from 'react';

import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';

import {Locale} from '@/types/locale';
import {PageStatic} from '@/ui/pages/static/static-page';
import {draftMetadata} from '@/utils/seo';

import {StaticPageService} from '../../[slug]/static-page-service';

type Props = {
    params: Promise<{
        locale: Locale;
        slug: string;
    }>;
};

const service = new StaticPageService();

export function generateMetadata(): Metadata {
    return draftMetadata;
}

export default async function Page({params}: Props) {
    const {slug, locale} = await params;
    setRequestLocale(locale);

    const page = await service.getPreviewEntry(slug, locale);

    if (!page) {
        notFound();
    }

    return <PageStatic source={page.content} locale={locale} entryId={page.id} />;
}
