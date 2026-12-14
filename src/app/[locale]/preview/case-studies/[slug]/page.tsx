import type {Metadata} from 'next';

import React from 'react';

import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';

import {Locale} from '@/types/locale';
import {PageCaseStudy} from '@/ui/pages/case-study/case-study';
import {draftMetadata} from '@/utils/seo';

import {CaseStudyPageService} from '../../../case-studies/[slug]/case-study-page-service';

type Props = {
    params: Promise<{
        locale: Locale;
        slug: string;
    }>;
};

const service = new CaseStudyPageService();

export function generateMetadata(): Metadata {
    return draftMetadata;
}

export default async function Page({params}: Props) {
    const {slug, locale} = await params;
    setRequestLocale(locale);

    const caseStudy = await service.getPreviewEntry(slug, locale);

    if (!caseStudy) {
        notFound();
    }

    const {position, next} = await service.getPositionAndNext(caseStudy, locale);

    return <PageCaseStudy caseStudy={caseStudy} position={position} next={next} />;
}
