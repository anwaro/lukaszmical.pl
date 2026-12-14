import type {Metadata} from 'next';

import {cache} from 'react';

import {getLocalizedEntry, listEntries} from '@/services/content/entry-store';
import {resolveEntryVisibility} from '@/services/content/entry-visibility';
import {HOMEPAGE_SLUG} from '@/types/entry';
import {Locale} from '@/types/locale';
import {draftMetadata, entryMetadata} from '@/utils/seo';

// The homepage entry is served at `/`, not under its slug. Cached per
// request: generateMetadata and the page both need it.
const getPage = cache((slug: string, locale: Locale) =>
    slug === HOMEPAGE_SLUG ? null : getLocalizedEntry('page', slug, locale),
);

export class StaticPageService {
    // Slugs to prerender at build time — every published static page except
    // the homepage, which has its own route at `/`. `listEntries` already
    // filters to published, so there's no risk of baking a draft in.
    async getStaticSlugs(locale: Locale): Promise<string[]> {
        const list = await listEntries(locale, {kind: 'page'});
        return list
            .filter((item) => item.slug !== HOMEPAGE_SLUG)
            .map((item) => item.slug);
    }

    async getMetadata(slug: string, locale: Locale): Promise<Metadata> {
        const page = await getPage(slug, locale);
        if (!page) {
            return {};
        }
        return page.published
            ? entryMetadata(page, locale, `/${slug}`)
            : draftMetadata;
    }

    async getVisibleEntry(slug: string, locale: Locale) {
        return resolveEntryVisibility(await getPage(slug, locale));
    }

    // For `/preview`: the entry whatever its published state, no visibility
    // check — that route is gated by its own admin-only layout instead.
    async getPreviewEntry(slug: string, locale: Locale) {
        return getPage(slug, locale);
    }
}
