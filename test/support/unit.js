/* eslint no-empty-pattern: ["error", { "allowObjectPatternsAsParameters": true }] -- Playwright requires destructured fixture parameters. */
import { Session } from 'node:inspector/promises';
import process from 'node:process';
import { test as base, expect } from '@playwright/test';
import { addCoverageReport } from 'monocart-reporter';

export { expect };

const sourceRoot = new URL('../../src/', import.meta.url).href;

export const test = base.extend({
    unitCoverage: [async ({}, use, workerInfo) => {
        if (process.env.FROST_UI_TABLES_COVERAGE !== 'true') {
            await use();
            return;
        }

        const session = new Session();
        session.connect();

        try {
            await session.post('Debugger.enable');
            await session.post('Profiler.enable');
            await session.post('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
            await use();

            const { result } = await session.post('Profiler.takePreciseCoverage');
            const coverage = result.filter((entry) => entry.url.startsWith(sourceRoot));

            for (const entry of coverage) {
                const { scriptSource } = await session.post('Debugger.getScriptSource', { scriptId: entry.scriptId });
                entry.source = scriptSource;
            }

            await addCoverageReport(coverage, workerInfo);
        } finally {
            session.disconnect();
        }
    }, {
        auto: true,
        scope: 'worker',
    }],
});
