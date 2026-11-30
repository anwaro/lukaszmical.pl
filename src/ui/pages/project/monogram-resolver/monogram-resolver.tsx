'use client';

import React from 'react';

import {PageMonogramResolverLogs} from './components/monogram-resolver-logs';
import {PageMonogramResolverBox} from './components/monogram-resolver-box';
import {PageMonogramResolverImage} from './components/monogram-resolver-image';
import {PageMonogramResolverGrid} from './components/grid/monogram-resolver-grid';
import {monogramResolverExamples} from './components/monogram-resolver-examples';
import {usePageMonogramResolver} from './monogram-resolver.hook';

export function PageMonogramResolver() {
    const {
        events,
        onFileChange,
        onExampleChange,
        groups,
        cells,
        image,
        processedImage,
    } = usePageMonogramResolver();

    return (
        <div className="container mx-auto mt-12 flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                <div className="flex flex-col gap-6 xl:col-span-4">
                    <PageMonogramResolverBox title={`FILE ${image.name}`}>
                        <div className="flex flex-wrap items-center gap-3">
                            <input
                                type={'file'}
                                accept={'image/*'}
                                onChange={onFileChange}
                            />
                            <select
                                className="border border-white bg-transparent"
                                defaultValue={''}
                                onChange={onExampleChange}
                            >
                                <option value="">— load example —</option>
                                {monogramResolverExamples.map((example) => (
                                    <option key={example.url} value={example.url}>
                                        {example.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </PageMonogramResolverBox>
                    <PageMonogramResolverBox title={'LOGS'}>
                        <PageMonogramResolverLogs events={events} />
                    </PageMonogramResolverBox>
                </div>
                <div className="flex flex-col gap-6 xl:col-span-8">
                    <PageMonogramResolverGrid groups={groups} cells={cells} />
                </div>
            </div>
            <PageMonogramResolverImage
                image={image}
                processedImage={processedImage}
                groups={groups}
            />
        </div>
    );
}
