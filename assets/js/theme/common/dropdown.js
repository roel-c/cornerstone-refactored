const OPEN_CLASS = 'is-open';
const FOUNDATION_OPEN_CLASS = 'f-open-dropdown';

export const DropdownEvents = {
    opened: 'opened.dropdown',
    closed: 'closed.dropdown',
};

function closeDropdown($dropdown, $trigger) {
    $dropdown
        .removeClass(`${OPEN_CLASS} ${FOUNDATION_OPEN_CLASS}`)
        .attr('aria-hidden', 'true');

    if ($trigger) {
        $trigger.attr('aria-expanded', 'false');
    }

    $dropdown.trigger(DropdownEvents.closed);
}

function openDropdown($dropdown, $trigger) {
    $dropdown
        .addClass(`${OPEN_CLASS} ${FOUNDATION_OPEN_CLASS}`)
        .attr('aria-hidden', 'false');

    if ($trigger) {
        $trigger.attr('aria-expanded', 'true');
    }

    $dropdown.trigger(DropdownEvents.opened);
}

function closeAllDropdowns() {
    $(`.${OPEN_CLASS}[data-dropdown-content]`).each((_, el) => {
        const $el = $(el);
        const id = $el.attr('id');
        const $trigger = id ? $(`[data-dropdown="${id}"]`) : null;
        closeDropdown($el, $trigger);
    });
}

export default function initDropdowns($context) {
    const $triggers = $('[data-dropdown]', $context);

    $triggers.each((_, trigger) => {
        const $trigger = $(trigger);
        const targetId = $trigger.data('dropdown');
        const $dropdown = $(`#${targetId}`);

        if (!$dropdown.length) return;

        $trigger.attr({
            'aria-haspopup': 'true',
            'aria-expanded': 'false',
            'aria-controls': targetId,
        });

        $trigger.on('click', (event) => {
            event.preventDefault();
            event.stopPropagation();

            if ($dropdown.hasClass(OPEN_CLASS)) {
                closeDropdown($dropdown, $trigger);
            } else {
                closeAllDropdowns();
                openDropdown($dropdown, $trigger);
            }
        });
    });

    $(document).on('click', (event) => {
        if (!$(event.target).closest('[data-dropdown], [data-dropdown-content]').length) {
            closeAllDropdowns();
        }
    });

    $(document).on('keyup', (event) => {
        if (event.which === 27) {
            closeAllDropdowns();
        }
    });
}
