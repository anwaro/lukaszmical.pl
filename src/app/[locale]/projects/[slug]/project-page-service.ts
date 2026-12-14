import type {Metadata} from 'next';

import {cache} from 'react';

import {notFound, redirect} from 'next/navigation';

import {getLocalizedEntry, listEntries} from '@/services/content/entry-store';
import {resolveEntryVisibility} from '@/services/content/entry-visibility';
import {LocalProjectService} from '@/services/local-project-service';
import {ProjectRenderer} from '@/services/project-renderer';
import {EntryBase, LocalizedEntry, EntryListItem} from '@/types/entry';
import {Locale} from '@/types/locale';
import {draftMetadata, entryJsonLd, entryMetadata} from '@/utils/seo';

// Cached per request: generateMetadata and the page both need it.
const getProject = cache((slug: string, locale: Locale) =>
    getLocalizedEntry('project', slug, locale),
);

// The legacy "app" bundles are read from disk — uncached filesystem reads at
// render time block prerendering the same way a stray `fetch` would. They
// only change on redeploy, so caching them indefinitely (no tag, nothing
// ever invalidates it) is safe.
async function renderLocalProjectHtml(
    project: Pick<EntryBase, 'slug' | 'options'>,
): Promise<string | undefined> {
    'use cache';
    const localProject = await new LocalProjectService().toLocalProject(
        project,
        true,
    );
    if (!localProject) {
        return undefined;
    }
    return new ProjectRenderer().render(localProject, true);
}

// How many other projects the write-up page links to.
const OTHERS_LIMIT = 3;

export type ProjectPageResolution = {
    jsonLd: ReturnType<typeof entryJsonLd>;
} & (
    | {presentation: 'article'; project: LocalizedEntry; others: EntryListItem[]}
    | {presentation: 'iframe'; html: string}
);

export class ProjectPageService {
    // Slugs to prerender at build time — every published project, whatever
    // its presentation. `listEntries` already filters to published, so
    // there's no risk of baking a draft into the static output.
    async getStaticSlugs(locale: Locale): Promise<string[]> {
        const list = await listEntries(locale, {kind: 'project'});
        return list.map((item) => item.slug);
    }

    async getMetadata(slug: string, locale: Locale): Promise<Metadata> {
        const project = await getProject(slug, locale);
        if (!project) {
            return {};
        }
        return project.published
            ? entryMetadata(project, locale, `/projects/${slug}`)
            : draftMetadata;
    }

    // Resolves a project to what the page should render. Calls `notFound()`
    // or `redirect()` itself (never returning) for the cases that aren't a
    // page to render.
    async resolve(slug: string, locale: Locale): Promise<ProjectPageResolution> {
        const project = resolveEntryVisibility(await getProject(slug, locale));

        if (!project) {
            notFound();
        }

        return this.resolveEntry(project, slug, locale);
    }

    // For `/preview`: resolves whatever the entry's published state, no
    // visibility check — that route is gated by its own admin-only layout.
    async resolvePreview(
        slug: string,
        locale: Locale,
    ): Promise<ProjectPageResolution> {
        const project = await getProject(slug, locale);

        if (!project) {
            notFound();
        }

        return this.resolveEntry(project, slug, locale);
    }

    private async resolveEntry(
        project: LocalizedEntry,
        slug: string,
        locale: Locale,
    ): Promise<ProjectPageResolution> {
        if (project.presentation === 'link') {
            if (!project.linkUrl) {
                notFound();
            }
            redirect(project.linkUrl);
        }

        const jsonLd = entryJsonLd(project, locale, `/projects/${slug}`);

        if (project.presentation === 'article') {
            const others = (await listEntries(locale, {kind: 'project'}))
                .filter((other) => other.id !== project.id)
                .slice(0, OTHERS_LIMIT);

            return {presentation: 'article', project, others, jsonLd};
        }

        const html = await renderLocalProjectHtml(project);

        if (!html) {
            console.log('localProject not found');
            notFound();
        }

        return {presentation: 'iframe', html, jsonLd};
    }
}
