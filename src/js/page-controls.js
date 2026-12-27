import $ from '@fr0st/query';
import { getPageRange } from './pagination.js';

/**
 * Updates page links in place so keyboard focus survives a page change.
 * @param {HTMLElement} pagination The page navigation container.
 * @param {number} page The active page.
 * @param {number} total The page count.
 * @param {object} settings The table presentation settings.
 * @param {Record<string, string>} settings.classes The table classes.
 * @param {string} settings.controls The table ID.
 * @param {Record<string, string>} settings.icons The navigation icons.
 * @param {object} settings.lang The translated labels.
 */
export function renderPageControls(pagination, page, total, { classes, controls, icons, lang }) {
    const createItem = (target, text, icon) => {
        const label = text ? `${text} ${lang.page}` : `${lang.page} ${target}`;
        const container = $.create('div', { class: classes.pageItem });
        const link = $.create('button', {
            html: icon || text || target,
            class: classes.pageLink,
            attributes: {
                'type': 'button',
                'title': label,
                'aria-label': label,
                'aria-controls': controls,
            },
            dataset: { uiPage: target },
        });
        $.append(container, link);
        return container;
    };

    const setDisabled = (container, disabled) => {
        const link = $.findOne(':scope > [data-ui-page]', container);

        $.setProperty(link, { disabled });

        if (disabled) {
            $.addClass(container, classes.pageDisabled);
            $.setAttribute(link, {
                'aria-disabled': true,
                'tabindex': -1,
            });
        } else {
            $.removeClass(container, classes.pageDisabled);
            $.removeAttribute(link, 'aria-disabled');
            $.removeAttribute(link, 'tabindex');
        }
    };

    const children = $.children(pagination);

    if (!children.length) {
        for (const action of ['first', 'previous', 'next', 'last']) {
            const item = createItem(action === 'previous' ? 'prev' : action, lang.paginate[action], icons[action]);
            $.append(pagination, item);
            children.push(item);
        }
    }

    const firstPage = children.shift();
    const prevPage = children.shift();
    const lastPage = children.pop();
    const nextPage = children.pop();
    setDisabled(firstPage, page === 1);
    setDisabled(prevPage, page === 1);
    setDisabled(nextPage, page === total);
    setDisabled(lastPage, page === total);

    const { startPage, endPage } = getPageRange(page, total);

    const pageLinks = {};

    for (const child of children) {
        const link = $.findOne(':scope > [data-ui-page]', child);
        const number = $.getDataset(link, 'uiPage');

        if (number < startPage || number > endPage) {
            $.detach(child);
        } else {
            pageLinks[number] = child;
        }
    }

    let lastLink = prevPage;

    for (let current = startPage; current <= endPage; current++) {
        let pageItem;

        if (current in pageLinks) {
            pageItem = pageLinks[current];
        } else {
            pageItem = createItem(current);
            $.insertAfter(pageItem, lastLink);
        }

        const pageButton = $.findOne('button', pageItem);

        if (current === page) {
            $.setAttribute(pageButton, { 'aria-current': 'page' });
            $.addClass(pageItem, classes.pageActive);
        } else {
            $.removeAttribute(pageButton, 'aria-current');
            $.removeClass(pageItem, classes.pageActive);
        }

        lastLink = pageItem;
    }
}
