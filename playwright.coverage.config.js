import process from 'node:process';
import { defineConfig } from '@playwright/test';
import baseConfig from './playwright.config.js';
import unitConfig from './playwright.unit.config.js';

process.env.FROST_UI_TABLES_COVERAGE = 'true';

const normalizePath = (filePath) => filePath.replaceAll('\\', '/');
const sourceMapUrl = new URL('./dist/frost-ui-tables.js.map', import.meta.url).href;

export default defineConfig({
    ...baseConfig,
    projects: [
        {
            name: 'coverage',
            use: { browserName: 'chromium' },
        },
        {
            ...unitConfig,
            name: 'unit',
        },
    ],
    reporter: [
        ['line'],
        [
            'monocart-reporter',
            {
                name: 'Frost UI Tables Coverage',
                outputFile: './test-results/coverage/index.html',
                coverage: {
                    name: 'Frost UI Tables Source Coverage',
                    outputDir: './coverage',
                    reports: [
                        'console-summary',
                        'html',
                        'lcovonly',
                    ],
                    entryFilter: (entry) => entry.url.startsWith('file:') ||
                        normalizePath(entry.url).endsWith('/assets/frost-ui-tables.js'),
                    // Playwright maps unit modules to bare filenames. Keep their source directories.
                    sourcePath: (filePath, { distFile }) => distFile?.startsWith('src/') ? distFile : filePath,
                    sourceFilter: (sourcePath) => {
                        const normalizedPath = normalizePath(sourcePath);

                        // The browser entry only re-exports the component, so bundling
                        // erases it and V8 cannot associate runtime ranges with the file.
                        return normalizedPath.startsWith('src/js/') &&
                            normalizedPath !== 'src/js/browser.js';
                    },
                    sourceMapResolver: (_url, defaultResolver) => defaultResolver(sourceMapUrl),
                    all: './src/js',
                },
            },
        ],
    ],
});
