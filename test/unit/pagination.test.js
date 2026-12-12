import { expect, test } from '#unit';
import { getLastOffset, getPageCount, getPageRange } from '../../src/js/pagination.js';

test.describe('Table pagination', () => {
    for (const [count, pages, offset] of [
        [0, 1, 0],
        [1, 1, 0],
        [20, 2, 10],
        [21, 3, 20],
    ]) {
        test(`counts pages and locates the last page for ${count} rows`, () => {
            expect(getPageCount(count, 10)).toBe(pages);
            expect(getLastOffset(count, 10)).toBe(offset);
        });
    }

    for (const [page, total, startPage, endPage] of [
        [1, 1, 1, 1],
        [2, 4, 1, 4],
        [1, 8, 1, 5],
        [4, 8, 2, 6],
        [8, 8, 4, 8],
    ]) {
        test(`shows links ${startPage} to ${endPage} on page ${page} of ${total}`, () => {
            expect(getPageRange(page, total)).toEqual({ startPage, endPage });
        });
    }
});
