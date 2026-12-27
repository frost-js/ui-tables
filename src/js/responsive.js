/** @import { TableColumn } from './table.js'; */

import $ from '@fr0st/query';

/**
 * Measures the existing cells and collapses lower-priority columns until the table fits.
 * @param {HTMLTableElement} table The rendered table.
 * @param {number} width The available container width.
 * @param {object} options The current render pass.
 * @param {TableColumn[]} options.columns The column definitions.
 * @param {number[]} options.visible The visible data column indexes.
 * @param {Array<{detail?: HTMLElement|null}>} options.rows The rendered rows.
 * @param {() => boolean} options.active Whether this draw is still current.
 * @param {(collapsed: Set<number>) => void} options.apply Applies each measurement step.
 */
export function measureColumns(table, width, { columns, visible, rows, active, apply }) {
    const candidates = visible.filter((index) => columns[index].responsivePriority !== null)
        .sort((a, b) => columns[b].responsivePriority - columns[a].responsivePriority || b - a);
    const releases = [];
    const collapsed = new Set();

    try {
        for (const [property, value] of [['width', 'max-content'], ['max-width', 'none'], ['table-layout', 'auto']]) {
            releases.push($.setStyleLock(table, property, value, { important: true }));
        }

        // Detail rows must not affect intrinsic column widths.
        for (const entry of rows) {
            if (entry.detail) {
                $.setProperty(entry.detail, 'hidden', true);
            }
        }

        apply(collapsed);
        for (const index of candidates) {
            if (!active() || visible.length - collapsed.size <= 1 || $.rect(table).width <= width + 1) {
                break;
            }

            collapsed.add(index);
            apply(collapsed);
        }
    } finally {
        for (const release of releases) {
            release();
        }
    }
}
