import {describe, expect, it, vi} from 'vitest';

import {urlToFile} from './url-to-file';

describe('urlToFile', () => {
    it('fetches the url and wraps the response in a File with the given name', async () => {
        const blob = new Blob(['abc'], {type: 'image/webp'});
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({blob: () => Promise.resolve(blob)}),
        );

        const file = await urlToFile('/examples/1-unsolved.webp', '1-unsolved.webp');

        expect(fetch).toHaveBeenCalledWith('/examples/1-unsolved.webp');
        expect(file.name).toBe('1-unsolved.webp');
        expect(file.type).toBe('image/webp');
        expect(await file.text()).toBe('abc');

        vi.unstubAllGlobals();
    });
});
