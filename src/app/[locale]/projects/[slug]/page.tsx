import type {Metadata} from 'next';

import React from 'react';

import {setRequestLocale} from 'next-intl/server';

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

// There's no `generateStaticParams` for `slug`, so this is a dynamic segment
// without enumerated params: Next always renders it as a prerendered shell
// around a per-request content hole (same as `/admin/entries/[id]`, the
// existing dynamic-id route). `instant = false` lets that content hole do a
// request-time DB read instead of erroring the build. The read itself still
// goes through `EntryStore`'s cache, so repeat views of the same slug are
// cheap even though the route can't be a plain static page.
export const instant = false;

const service = new ProjectPageService();

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {slug, locale} = await params;
    return service.getMetadata(slug, locale);
}

export default async function Page({params}: Props) {
    const {slug, locale} = await params;
    setRequestLocale(locale);

    const resolution = await service.resolve(slug, locale);

    if (resolution.presentation === 'article') {
        return (
            <>
                <JsonLd data={resolution.jsonLd} />
                <ProjectPage project={resolution.project} others={resolution.others} />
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
