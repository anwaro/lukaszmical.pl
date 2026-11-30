import {Inter, JetBrains_Mono} from 'next/font/google';
import {getMessages, setRequestLocale} from 'next-intl/server';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {clsx} from 'clsx';

import {routing} from '@/i18n/routing';

type Props = {
    params: Promise<{
        locale: string;
    }>;
};

export function generateStaticParams() {
    return routing.locales.map((locale) => ({locale}));
}

const inter = Inter({
    weight: ['400', '500', '600'],
    subsets: ['latin', 'latin-ext'],
    variable: '--font-inter',
});

const jetbrains = JetBrains_Mono({
    weight: ['400', '500', '700'],
    subsets: ['latin', 'latin-ext'],
    variable: '--font-jetbrains',
});

export default async function RootLayout({children, params}: PWC<Props>) {
    const {locale: requested} = await params;
    const locale = hasLocale(routing.locales, requested)
        ? requested
        : routing.defaultLocale;

    setRequestLocale(locale);

    const messages = await getMessages();

    return (
        <NextIntlClientProvider
            messages={messages}
            locale={locale}
            timeZone={'Europe/Warsaw'}
        >
            <div
                className={clsx(
                    inter.variable,
                    jetbrains.variable,
                    'flex min-h-screen flex-1 flex-col bg-ink font-site text-fg',
                )}
            >
                {children}
            </div>
        </NextIntlClientProvider>
    );
}
