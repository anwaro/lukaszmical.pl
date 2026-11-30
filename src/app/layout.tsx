import type {Metadata, Viewport} from 'next';

import {Roboto} from 'next/font/google';
import {clsx} from 'clsx';

import {routing} from '@/i18n/routing';
import {ogImage, siteName, siteUrl} from '@/utils/seo';

import './globals.css';

// This layout is shared by `/admin` and every `[locale]` route, so it has no
// locale param of its own and reading the request's locale here (`cookies`/
// `headers`, which is what `getLocale()` falls back to above `[locale]`)
// would make the whole app render dynamically. Instead `<html lang>` defaults
// to `routing.defaultLocale` and a pre-paint script corrects it from the URL
// for the other locales — the documented workaround for a request-dependent
// `<html>` attribute under Cache Components.
const otherLocales = routing.locales.filter(
    (locale) => locale !== routing.defaultLocale,
);
const setHtmlLang = `(function(){var m=location.pathname.match(/^\\/(${otherLocales.join('|')})(?:\\/|$)/);if(m)document.documentElement.lang=m[1];})();`;

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: `${siteName} | Personal webpage`,
        template: `%s`,
    },
    description:
        'Personal website and portfolio of Łukasz Micał — web developer, ' +
        'with interactive projects including nonogram and number-sums solvers.',
    applicationName: siteName,
    authors: [{name: siteName, url: siteUrl}],
    creator: siteName,
    icons: {
        icon: [
            {url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png'},
            {url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png'},
            {url: '/favicon.ico'},
        ],
        apple: '/apple-touch-icon.png',
    },
    openGraph: {
        type: 'website',
        siteName,
        url: '/',
        images: [ogImage],
    },
    twitter: {
        card: 'summary_large_image',
        images: [ogImage],
    },
    robots: {
        index: true,
        follow: true,
    },
};

export const viewport: Viewport = {
    themeColor: '#000000',
};

const font = Roboto({
    weight: ['400', '700'],
    subsets: ['latin', 'latin-ext'],
});

export default function RootLayout({children}: PWC) {
    return (
        <html lang={routing.defaultLocale} className={clsx('dark', font.className)}>
            <head>
                <script dangerouslySetInnerHTML={{__html: setHtmlLang}} />
            </head>
            <body>{children}</body>
        </html>
    );
}
