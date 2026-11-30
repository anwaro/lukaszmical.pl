import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
    // async rewrites() {
    //     return [
    //         {
    //             source: '/:locale(en|pl)/projects/:name',
    //             destination: '/api/projects/show',
    //         },
    //     ];
    // },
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
        // again. Pages here are dynamic (the session cookie), whose default
        // stale time is 0.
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
