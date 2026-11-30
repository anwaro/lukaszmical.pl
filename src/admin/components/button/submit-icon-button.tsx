'use client';

import React, {ComponentProps} from 'react';

import {useFormStatus} from 'react-dom';

import {IconButton} from './icon-button';

type Props = Omit<
    ComponentProps<typeof IconButton>,
    'type' | 'loading' | 'href' | 'target'
>;

// An icon submit button that spins while its <form> action is pending.
export function SubmitIconButton(props: Props) {
    const {pending} = useFormStatus();

    return <IconButton type="submit" loading={pending} {...props} />;
}
