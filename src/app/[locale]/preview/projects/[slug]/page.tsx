import type {Metadata} from 'next';

import React from 'react';

import {setRequestLocale} from 'next-intl/server';

import {Locale} from '@/types/locale';
import {ProjectIframe} from '@/ui/pages/project/iframe/project-iframe';
import {ProjectPage} from '@/ui/pages/project/project-page';
import {draftMetadata} from '@/utils/seo';

import {ProjectPageService} from '../../../projects/[slug]/project-page-service';

type Props = {
    params: Promise<{
        locale: Locale;
        slug: string;
    }>;
};

const service = new ProjectPageService();

export function generateMetadata(): Metadata {
    return draftMetadata;
}

export default async function Page({params}: Props) {
    const {slug, locale} = await params;
    setRequestLocale(locale);

    const resolution = await service.resolvePreview(slug, locale);

    if (resolution.presentation === 'article') {
        return (
            <ProjectPage project={resolution.project} others={resolution.others} />
        );
    }

    return <ProjectIframe html={resolution.html} />;
}
