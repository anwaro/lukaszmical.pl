'use client';

import React from 'react';

import {useFormStatus} from 'react-dom';
import {LoaderCircle, LogOut} from 'lucide-react';

import {
    navItemClassName,
    navItemIconClassName,
} from '@/admin/components/nav-item/nav-item-model';

// The sidebar's logout submit, styled as a nav item; spins while logging out.
export function LogoutNavButton() {
    const {pending} = useFormStatus();
    const Icon = pending ? LoaderCircle : LogOut;

    return (
        <button
            type="submit"
            disabled={pending}
            aria-busy={pending || undefined}
            className={navItemClassName(
                false,
                'w-full cursor-pointer disabled:cursor-default disabled:opacity-60',
            )}
        >
            <Icon
                className={navItemIconClassName(pending)}
                strokeWidth={1.8}
                aria-hidden
            />
            {pending ? 'Wylogowywanie…' : 'Wyloguj'}
        </button>
    );
}
