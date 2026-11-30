'use client';

import React, {ReactNode} from 'react';

import {useFormStatus} from 'react-dom';

import {Button, ButtonProps} from './button';

type Props = Omit<ButtonProps, 'type' | 'loading' | 'href' | 'target'> & {
    // Shown instead of the children while the form is submitting („Zapisywanie…”).
    pendingChildren?: ReactNode;
};

// A submit button that shows a spinner while its <form> action is pending —
// for forms posting straight to a server action (no useActionState at hand).
export function SubmitButton({pendingChildren, children, ...props}: Props) {
    const {pending} = useFormStatus();

    return (
        <Button type="submit" loading={pending} {...props}>
            {pending && pendingChildren ? pendingChildren : children}
        </Button>
    );
}
