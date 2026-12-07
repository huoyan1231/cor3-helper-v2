import { defineConfig } from 'vitest/config';

export default defineConfig({
    define: {
        __COR3_BROWSER__: '"chrome"',
    },
    test: {
        include: ['src/**/*.test.ts'],
        environment: 'node',
    },
});
