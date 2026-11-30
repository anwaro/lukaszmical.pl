import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
    // Lets the CMS pages (homepage, case studies, projects) be cached/ISR'd
    // via `use cache` instead of rendering on every request. Pairs with the
    // Suspense-isolated admin chrome in `AdminEditLink` and the draft-only
    // cookie read in `resolveEntryVisibility`.
    cacheComponents: true,
    // `true` is the recommended default, but it makes `next-mdx-remote`'s
    // runtime-evaluated MDX components crash on real requests (the compiled
    // component ends up a mix of dev/prod React elements across the
    // static-shell and streamed-dynamic render passes). Content pages here
    // are all MDX, so this stays `false` until that's fixed upstream.
    partialPrefetching: false,
    // Heavy media of the legacy projects lives in R2 (img.lukaszmical.pl),
    // uploaded with scripts/upload-legacy-assets.ts. Proxying keeps them on
    // this origin, so the old scripts need no CORS (Web Audio in mp3player,
    // WebGL textures in car3d) and no URL changes.
    async rewrites() {
        const r2 = process.env.R2_BUCKET_PUBLIC_URL;
        return [
            {
                source: '/projects/mp3player/songs/:file',
                destination: `${r2}/projects/mp3player/songs/:file`,
            },
            {
                source: '/projects/car3d/image/:file(gtr_1\\.obj|UV_Grid_Sm\\.jpg)',
                destination: `${r2}/projects/car3d/image/:file`,
            },
        ];
    },
    // transpilePackages: ['next-mdx-remote'],
    async redirects() {
        return [
            {
                source: '/project/:name',
                destination: '/projects/:name',
                permanent: true,
            },
            // The about and contact pages became sections of the homepage.
            {
                source: '/about',
                destination: '/#o-mnie',
                permanent: true,
            },
            {
                source: '/contact',
                destination: '/#kontakt',
                permanent: true,
            },
            {
                source: '/en/about',
                destination: '/en#o-mnie',
                permanent: true,
            },
            {
                source: '/en/contact',
                destination: '/en#kontakt',
                permanent: true,
            },
            {
                source: '/projects/show/:name',
                destination: '/projects/:name',
                permanent: true,
            },
        ];
    },
    experimental: {
        // Keep visited pages in the client router cache, so going back to a
        // page (e.g. switching the language back) does not hit the server
        // again. The admin is fully dynamic (the session cookie), whose
        // default stale time is 0.
        staleTimes: {
            dynamic: 300,
        },
        serverActions: {
            // Matches the media library's own upload limit (uploadMediaAction).
            bodySizeLimit: '10mb',
        },
    },
    // The routes that render bundled interactive projects read files from
    // `public/projects` with `fs` at runtime. Vercel serves `public/` as static
    // assets and does not include it in the serverless function bundle by
    // default, so force-trace it into those routes.
    // Only the HTML templates are read at runtime; css/js are listed with
    // readdir and served statically from /projects. Media (mp3, images, 3D
    // models) never needs to be in the function bundle.
    outputFileTracingIncludes: {
        '/*/projects/*': ['./public/projects/**/*.{html,css,js}'],
        '/api/projects/*': ['./public/projects/**/*.{html,css,js}'],
    },
    // Vercel optimizes images itself, so sharp's native binaries are dead
    // weight in every function.
    outputFileTracingExcludes: {
        '*': ['node_modules/sharp/**', 'node_modules/@img/**'],
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: `${process.env.R2_BUCKET_PUBLIC_URL}`.replace(
                    'https://',
                    '',
                ),
                port: '',
                pathname: '**',
            },
        ],
    },
};

export default withNextIntl(nextConfig);
