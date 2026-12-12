/** @import { TableColumn, TableFilter, TableOrder } from './table.js'; */

import $ from '@fr0st/query';
import { matchesFilter, normalizeSortValue } from './data.js';

/**
 * Filters local rows by search term, column filters and row predicate in order.
 * @param {number[]} indexes The source row indexes.
 * @param {object} options The filter settings.
 * @param {TableColumn[]} options.columns The normalized columns.
 * @param {string} options.term The lowercase search term.
 * @param {TableFilter[]} options.filters The column filters.
 * @param {function(number, number): *} options.getValue Resolves a filter value.
 * @param {(function(number): boolean)|null} options.rowFilter The optional row predicate.
 * @param {function(): boolean} options.active Whether the draw is still current.
 * @returns {number[]|null} The matching indexes, or null if interrupted.
 */
export function filterIndexes(indexes, { columns, term, filters, getValue, rowFilter, active }) {
    if (term) {
        const matches = [];

        for (const rowIndex of indexes) {
            for (const [index, column] of columns.entries()) {
                if (!column.searchable) {
                    continue;
                }

                const value = getValue(rowIndex, index);

                if (!active()) {
                    return null;
                }

                if (String(value ?? '').toLocaleLowerCase().includes(term)) {
                    matches.push(rowIndex);
                    break;
                }
            }
        }

        indexes = matches;
    }

    for (const filter of filters) {
        const matches = [];
        const column = columns[filter.column];

        for (const rowIndex of indexes) {
            const value = getValue(rowIndex, filter.column);

            if (!active()) {
                return null;
            }

            if (matchesFilter(value, filter, column.type)) {
                matches.push(rowIndex);
            }
        }

        indexes = matches;
    }

    if (rowFilter) {
        const matches = [];

        for (const rowIndex of indexes) {
            const match = rowFilter(rowIndex);

            if (!active()) {
                return null;
            }

            if (typeof match !== 'boolean') {
                throw new TypeError('Row filters must return a boolean.');
            }

            if (match) {
                matches.push(rowIndex);
            }
        }

        indexes = matches;
    }

    return indexes;
}

/**
 * Sorts local rows, resolving each sort key once per row.
 * @param {number[]} indexes The row indexes to sort in place.
 * @param {object} options The ordering settings.
 * @param {TableColumn[]} options.columns The normalized columns.
 * @param {TableOrder[]} options.order The expanded column ordering.
 * @param {function(number, number): *} options.getValue Resolves a sort value.
 * @param {function(number, *, *): number} options.compare Invokes a column's custom comparator.
 * @param {function(): boolean} options.active Whether the draw is still current.
 * @returns {number[]|null} The ordered indexes, or null if interrupted.
 */
export function sortIndexes(indexes, { columns, order, getValue, compare, active }) {
    if (!order.length) {
        return indexes;
    }

    // Resolve keys once per row so sorting does not repeatedly invoke renderers.
    const values = new Map();

    for (const rowIndex of indexes) {
        const row = [];

        for (const [index] of order) {
            const column = columns[index];
            const raw = getValue(rowIndex, index);

            if (!active()) {
                return null;
            }

            row.push({ raw, value: normalizeSortValue(raw, column.type) });
        }

        values.set(rowIndex, row);
    }

    indexes.sort((a, b) => {
        if (!active()) {
            return 0;
        }

        for (const [key, [index, direction]] of order.entries()) {
            const column = columns[index];
            const aValue = values.get(a)[key];
            const bValue = values.get(b)[key];

            if (column.type !== 'auto' && (aValue.value === null || bValue.value === null)) {
                if (aValue.value === bValue.value) {
                    continue;
                }

                return aValue.value === null ? 1 : -1;
            }

            let difference;

            if (column.compare) {
                difference = compare(index, aValue.raw, bValue.raw);

                if (!active()) {
                    return 0;
                }

                if (!Number.isFinite(difference)) {
                    throw new TypeError('Column compare must return a finite number.');
                }
            } else if (column.type === 'number' || column.type === 'date' ||
                (column.type === 'auto' && $._isNumeric(aValue.value) && $._isNumeric(bValue.value))) {
                difference = Number(aValue.value) - Number(bValue.value);
            } else {
                const aText = String(aValue.value ?? '').toLocaleLowerCase();
                const bText = String(bValue.value ?? '').toLocaleLowerCase();

                difference = aText.localeCompare(bText);
            }

            if (difference) {
                return direction === 'desc' ? -difference : difference;
            }
        }

        // Equal values retain their original data order across sorting and filtering.
        return a - b;
    });

    if (!active()) {
        return null;
    }

    return indexes;
}
