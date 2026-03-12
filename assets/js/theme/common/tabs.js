const ACTIVE_CLASS = 'is-active';

function linkAriaControls($tabList) {
    const $tabs = $tabList.find('.tab');
    $tabs.each((_, tab) => {
        const $link = $(tab).find('a[role="tab"]');
        const href = $link.attr('href');
        if (!href || href.indexOf('#') !== 0) return;

        const panelId = href.substring(1);
        $link.attr('aria-controls', panelId);
    });
}

function activateTab($tabList, hash) {
    const $tabs = $tabList.find('.tab');
    const $tabContents = $tabList.next('.tabs-contents');
    const $target = $tabContents.find(hash);

    if (!$target.length) return;

    $tabs.removeClass(ACTIVE_CLASS);
    $tabs.has(`[href="${hash}"]`).addClass(ACTIVE_CLASS);

    $tabContents.children('.tab-content').removeClass(ACTIVE_CLASS);
    $target.addClass(ACTIVE_CLASS);

    $tabs.find('a[role="tab"]').attr({ 'aria-selected': 'false', tabindex: '-1' });
    const $activeLink = $tabs.has(`[href="${hash}"]`).find('a[role="tab"]');
    $activeLink.attr({ 'aria-selected': 'true', tabindex: '0' });

    $tabContents.find('[role="tabpanel"]').attr('aria-hidden', 'true');
    $target.filter('[role="tabpanel"]').attr('aria-hidden', 'false');
}

export default function initTabs($context) {
    const $tabLists = $('[data-tab]', $context);

    $tabLists.each((_, tabList) => {
        const $tabList = $(tabList);

        linkAriaControls($tabList);

        $tabList.on('click', '.tab-title', (event) => {
            event.preventDefault();

            const href = $(event.currentTarget).attr('href');
            if (!href || href.indexOf('#') !== 0) return;

            activateTab($tabList, href);
        });

        $tabList.on('keydown', '.tab-title', (event) => {
            const key = event.which;

            if (key === 13 || key === 32) {
                event.preventDefault();
                $(event.currentTarget).trigger('click');
                return;
            }

            if (key === 37 || key === 39) {
                event.preventDefault();
                const $tabs = $tabList.find('.tab-title');
                const currentIdx = $tabs.index(event.currentTarget);
                let nextIdx;

                if (key === 39) {
                    nextIdx = currentIdx + 1 >= $tabs.length ? 0 : currentIdx + 1;
                } else {
                    nextIdx = currentIdx - 1 < 0 ? $tabs.length - 1 : currentIdx - 1;
                }

                const $nextTab = $tabs.eq(nextIdx);
                $nextTab.trigger('focus').trigger('click');
            }
        });
    });

    if (window.location.hash && window.location.hash.indexOf('#tab-') === 0) {
        const hash = window.location.hash;
        const $tabList = $tabLists.has(`[href="${hash}"]`);
        if ($tabList.length) {
            activateTab($tabList, hash);
        }
    }
}
