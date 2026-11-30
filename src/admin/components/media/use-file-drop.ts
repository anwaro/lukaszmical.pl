'use client';

import React, {useState} from 'react';

// Files dragged in from the desktop — not a tile dragged within the grid
// (that one carries the asset key as text).
export function isFileDrag(event: React.DragEvent): boolean {
    return Array.from(event.dataTransfer.types).includes('Files');
}

// A drop zone for files from outside the browser. Enter/leave fire for every
// child the pointer crosses, so a depth counter tells when it really left.
export function useFileDrop(onFiles: (files: File[]) => void) {
    const [depth, setDepth] = useState(0);

    const dropProps = {
        onDragEnter: (event: React.DragEvent) => {
            if (isFileDrag(event)) {
                event.preventDefault();
                setDepth((current) => current + 1);
            }
        },
        onDragOver: (event: React.DragEvent) => {
            if (isFileDrag(event)) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'copy';
            }
        },
        onDragLeave: (event: React.DragEvent) => {
            if (isFileDrag(event)) {
                setDepth((current) => Math.max(0, current - 1));
            }
        },
        onDrop: (event: React.DragEvent) => {
            if (isFileDrag(event)) {
                event.preventDefault();
                setDepth(0);
                onFiles(Array.from(event.dataTransfer.files));
            }
        },
    };

    return {isOver: depth > 0, dropProps};
}
