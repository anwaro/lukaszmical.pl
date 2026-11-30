'use client';

import React, {useEffect, useState} from 'react';

import {Check, Copy} from 'lucide-react';

import {Button} from '@/admin/components/button/button';

type Props = {
    url: string;
};

// Copies the public URL; the label confirms it for two seconds.
export function MediaCopyUrlButton({url}: Props) {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) {
            return;
        }
        const timeout = setTimeout(() => setCopied(false), 2000);
        return () => clearTimeout(timeout);
    }, [copied]);

    return (
        <Button
            icon={copied ? Check : Copy}
            className="w-full"
            onClick={() => {
                navigator.clipboard.writeText(url).then(
                    () => setCopied(true),
                    () => setCopied(false),
                );
            }}
        >
            {copied ? 'Skopiowano' : 'Kopiuj URL'}
        </Button>
    );
}
