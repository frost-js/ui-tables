/**
 * Gets the offset of the last page, including for empty results.
 * @param {number} count The number of matching rows.
 * @param {number} limit The page length.
 * @returns {number} The zero-based row offset.
 */
export function getLastOffset(count, limit) {
    return (getPageCount(count, limit) - 1) * limit;
}

/**
 * Counts pages, keeping the first page available for empty results.
 * @param {number} count The number of matching rows.
 * @param {number} limit The page length.
 * @returns {number} The number of pages.
 */
export function getPageCount(count, limit) {
    return Math.max(1, Math.ceil(count / limit));
}

/**
 * Gets the window of up to five numbered page links.
 * @param {number} page The current page.
 * @param {number} total The number of pages.
 * @returns {{startPage: number, endPage: number}} The inclusive page range.
 */
export function getPageRange(page, total) {
    const startPage = Math.max(1, Math.min(page - 2, total - 4));
    const endPage = Math.min(total, startPage + 4);

    return { startPage, endPage };
}
