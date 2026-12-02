import {fileURLToPath} from 'node:url';

import {configDefaults, defineConfig} from 'vitest/config';

export default defineConfig({
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    test: {
        setupFiles: ['./vitest.setup.ts'],
        // Keeps out sibling checkouts under .claude/worktrees/ — otherwise
        // their own spec files get swept into this project's run too.
        exclude: [...configDefaults.exclude, '**/.claude/**'],
    },
});
