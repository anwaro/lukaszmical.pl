// Under Cache Components, Next.js refuses to build a route whose
// `generateStaticParams` returns an empty array — it needs at least one
// param to validate the render path against. When a content list is
// genuinely empty (no entries yet), return this instead; the page checks
// for it and calls `notFound()`, which is itself a valid, buildable render.
export const PLACEHOLDER_SLUG = '__placeholder__';

export function toSlugParams(slugs: string[]): {slug: string}[] {
    return slugs.length ? slugs.map((slug) => ({slug})) : [{slug: PLACEHOLDER_SLUG}];
}
