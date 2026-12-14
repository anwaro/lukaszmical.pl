import type {Metadata} from 'next';

import {cache} from 'react';

import {getLocalizedEntry, listEntries} from '@/services/content/entry-store';
import {resolveEntryVisibility} from '@/services/content/entry-visibility';
import {LocalizedEntry} from '@/types/entry';
import {Locale} from '@/types/locale';
import {draftMetadata, entryJsonLd, entryMetadata} from '@/utils/seo';

// Cached per request: generateMetadata and the page both need it.
const getCaseStudy = cache((slug: string, locale: Locale) =>
    getLocalizedEntry('case_study', slug, locale),
);

export class CaseStudyPageService {
    // Slugs to prerender at build time — every published case study.
    // `listEntries` already filters to published, so there's no risk of
    // baking a draft into the static output.
    async getStaticSlugs(locale: Locale): Promise<string[]> {
        const list = await listEntries(locale, {kind: 'case_study'});
        return list.map((item) => item.slug);
    }

    async getMetadata(slug: string, locale: Locale): Promise<Metadata> {
        const caseStudy = await getCaseStudy(slug, locale);
        if (!caseStudy) {
            return {};
        }
        return caseStudy.published
            ? entryMetadata(caseStudy, locale, `/case-studies/${slug}`)
            : draftMetadata;
    }

    async getVisibleEntry(slug: string, locale: Locale) {
        return resolveEntryVisibility(await getCaseStudy(slug, locale));
    }

    // For `/preview`: the entry whatever its published state, no visibility
    // check — that route is gated by its own admin-only layout instead.
    async getPreviewEntry(slug: string, locale: Locale) {
        return getCaseStudy(slug, locale);
    }

    getJsonLd(caseStudy: LocalizedEntry, slug: string, locale: Locale) {
        return entryJsonLd(caseStudy, locale, `/case-studies/${slug}`);
    }

    // The case study's number and the next one to read, among the published
    // list. Unpublished drafts are not on that list: number them last, link
    // to the first.
    async getPositionAndNext(caseStudy: LocalizedEntry, locale: Locale) {
        const list = await listEntries(locale, {
            kind: 'case_study',
        });
        const index = list.findIndex((item) => item.id === caseStudy.id);
        const position = index === -1 ? list.length + 1 : index + 1;
        const candidate = list.length ? list[(index + 1) % list.length] : null;
        const next = candidate && candidate.id !== caseStudy.id ? candidate : null;

        return {position, next};
    }
}
