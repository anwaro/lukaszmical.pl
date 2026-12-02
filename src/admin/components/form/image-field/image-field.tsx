import {useState} from 'react';

import Image from 'next/image';
import {useField} from 'formik';
import {X} from 'lucide-react';

import {MediaPickerModal} from '@/admin/components/media/media-picker-modal';

type Props = {
    name: string;
    className?: string;
    placeholder?: string;
};

export const ImageField = ({name, className, placeholder}: Props) => {
    const [field, _, {setValue}] = useField<string>(name);
    const [open, setOpen] = useState(false);

    return (
        <>
            <input
                value={field.value}
                className={className}
                placeholder={placeholder}
                readOnly
                onClick={() => setOpen(true)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setOpen(true);
                    }
                }}
            />

            {Boolean(field.value) && (
                <button
                    type="button"
                    onClick={() => setValue('')}
                    aria-label="Usuń obraz"
                    title="Usuń obraz"
                    className="pointer-events-auto absolute top-0 right-0 z-10 flex h-[38px] w-10 cursor-pointer items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                    <X className="size-4" strokeWidth={1.8} />
                </button>
            )}

            {Boolean(field.value) && (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    aria-label="Zmień obraz"
                    className="mt-2 block cursor-pointer"
                >
                    <Image
                        key={field.value}
                        src={field.value}
                        alt=""
                        width={160}
                        height={84}
                        className="h-20 w-auto max-w-40 rounded-lg border border-slate-200 object-cover dark:border-slate-800"
                        unoptimized={field.value.endsWith('.svg')}
                    />
                </button>
            )}

            <MediaPickerModal
                open={open}
                onClose={() => setOpen(false)}
                onSelect={(asset) => setValue(asset.url)}
            />
        </>
    );
};
