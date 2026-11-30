import React from 'react';

import {ArrowUpDown, ChevronDown} from 'lucide-react';

import {fieldInputClassName} from '@/admin/components/form/field-input-class-name';
import {
    MEDIA_SORT_OPTIONS,
    MediaSort,
    parseMediaSort,
} from '@/admin/components/media/media-sort-model';

type Props = {
    value: MediaSort;
    onChange: (sort: MediaSort) => void;
};

export function MediaSortSelect({value, onChange}: Props) {
    return (
        <div className="relative w-full shrink-0 sm:w-52">
            <ArrowUpDown
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                strokeWidth={1.8}
                aria-hidden
            />
            <select
                aria-label="Sortuj"
                className={fieldInputClassName(
                    'cursor-pointer appearance-none pr-9 pl-9',
                )}
                value={value}
                onChange={(event) => onChange(parseMediaSort(event.target.value))}
            >
                {MEDIA_SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400"
                strokeWidth={1.8}
                aria-hidden
            />
        </div>
    );
}
