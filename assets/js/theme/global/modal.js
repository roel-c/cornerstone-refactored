// eslint-disable-next-line import/no-cycle
import foundation from './foundation';

const bodyActiveClass = 'has-activeModal';
const loadingOverlayClass = 'loadingOverlay';
const modalBodyClass = 'modal-body';
const modalContentClass = 'modal-content';

const SizeClasses = {
    small: 'modal--small',
    large: 'modal--large',
    normal: '',
};

export const ModalEvents = {
    close: 'close.modal',
    closed: 'closed.modal',
    open: 'open.modal',
    opened: 'opened.modal',
    loaded: 'loaded.modal',
};

function getSizeFromModal($modal) {
    if ($modal.hasClass(SizeClasses.small)) {
        return 'small';
    }

    if ($modal.hasClass(SizeClasses.large)) {
        return 'large';
    }

    return 'normal';
}

function getViewportHeight(multipler = 1) {
    const viewportHeight = $(window).height();

    return viewportHeight * multipler;
}

function wrapModalBody(content) {
    const $modalBody = $('<div>');

    $modalBody
        .addClass(modalBodyClass)
        .html(content);

    return $modalBody;
}

function restrainContentHeight($content) {
    if ($content.length === 0) return;

    const $body = $(`.${modalBodyClass}`, $content);

    if ($body.length === 0) return;

    const bodyHeight = $body.outerHeight();
    const contentHeight = $content.outerHeight();
    const viewportHeight = getViewportHeight(0.9);
    const maxHeight = viewportHeight - (contentHeight - bodyHeight);

    $body.css('max-height', maxHeight);
}

function createModalContent($modal) {
    let $content = $(`.${modalContentClass}`, $modal);

    if ($content.length === 0) {
        const existingContent = $modal.children().not(`.${loadingOverlayClass}, .modal-close`);

        $content = $('<div>')
            .addClass(modalContentClass)
            .append(existingContent)
            .appendTo($modal);
    }

    return $content;
}

function createLoadingOverlay($modal) {
    let $loadingOverlay = $(`.${loadingOverlayClass}`, $modal);

    if ($loadingOverlay.length === 0) {
        $loadingOverlay = $('<div>')
            .addClass(loadingOverlayClass)
            .appendTo($modal);
    }

    return $loadingOverlay;
}

/**
 * Native <dialog> modal — replaces Foundation reveal
 * @param {jQuery} $modal — must be a <dialog> element
 * @param {Object} [options]
 * @param {string} [options.size]
 */
export class Modal {
    constructor($modal, {
        size = null,
    } = {}) {
        this.$modal = $modal;
        this.dialog = $modal[0];

        if (this.dialog?.localName !== 'dialog') {
            throw new Error('Modal requires a <dialog> element. Update template to use <dialog data-reveal>.');
        }

        this.$content = createModalContent(this.$modal);
        this.$overlay = createLoadingOverlay(this.$modal);
        this.defaultSize = size || getSizeFromModal($modal);
        this.size = this.defaultSize;
        this.pending = false;
        this.$preModalFocusedEl = null;

        this.setupAriaAttributes();

        this.onModalOpen = this.onModalOpen.bind(this);
        this.onModalOpened = this.onModalOpened.bind(this);
        this.onModalClose = this.onModalClose.bind(this);
        this.onModalClosed = this.onModalClosed.bind(this);

        this.bindEvents();

        this.$modal.on('click', '.dropdown-menu-button', e => {
            e.stopPropagation();
        });
    }

    get pending() {
        return this._pending;
    }

    set pending(pending) {
        this._pending = pending;

        if (pending) {
            this.$overlay.show();
        } else {
            this.$overlay.hide();
        }
    }

    get size() {
        return this._size;
    }

    set size(size) {
        this._size = size;

        this.$modal
            .removeClass(SizeClasses.small)
            .removeClass(SizeClasses.large)
            .addClass(SizeClasses[size] || '');
    }

    setupAriaAttributes() {
        const modalId = this.$modal.attr('id') || `modal-${Date.now()}`;
        if (!this.$modal.attr('id')) this.$modal.attr('id', modalId);

        const $title = this.$modal.find('.modal-header-title');
        if ($title.length) {
            const titleId = `${modalId}-title`;
            $title.attr('id', titleId);
            this.dialog.setAttribute('aria-labelledby', titleId);
        }

        const contentId = `${modalId}-content`;
        this.$content.attr('id', contentId);
        this.dialog.setAttribute('aria-describedby', contentId);
    }

    bindEvents() {
        this.$modal.on(ModalEvents.close, this.onModalClose);
        this.$modal.on(ModalEvents.closed, this.onModalClosed);
        this.$modal.on(ModalEvents.open, this.onModalOpen);
        this.$modal.on(ModalEvents.opened, this.onModalOpened);

        this.$modal.on('click', '.modal-close', (e) => {
            e.preventDefault();
            this.close();
        });

        this.dialog.addEventListener('close', this.onDialogClose.bind(this));
    }

    onDialogClose() {
        this.$modal.removeClass('open');
        this.$modal.trigger(ModalEvents.close);
        this.$modal.trigger(ModalEvents.closed);
    }

    open({
        size,
        pending = true,
        clearContent = true,
    } = {}) {
        if (this.dialog.open) return;

        this.pending = pending;

        if (size) {
            this.size = size;
        }

        if (clearContent) {
            this.clearContent();
        }

        this.$modal.trigger(ModalEvents.open);
        this.$modal.addClass('open');
        this.dialog.showModal();
        this.$modal.trigger(ModalEvents.opened);
    }

    close() {
        if (!this.dialog.open) return;

        this.$modal.trigger(ModalEvents.close);
        this.dialog.close();
    }

    updateContent(content, { wrap = false } = {}) {
        let $content = $(content);

        if (wrap) {
            $content = wrapModalBody(content);
        }

        this.pending = false;
        this.$content.html($content);
        this.$modal.trigger(ModalEvents.loaded);

        restrainContentHeight(this.$content);
        foundation(this.$content);
    }

    clearContent() {
        this.$content.html('');
    }

    setupFocusTrap() {
        // Native <dialog> with showModal() already traps focus and applies inert to the document.
        // Adding focus-trap on top causes conflicts and can lock up the page.
        if (!this.$preModalFocusedEl) this.$preModalFocusedEl = $(document.activeElement);
    }

    onModalClose() {
        $('body').removeClass(bodyActiveClass);
    }

    onModalClosed() {
        this.size = this.defaultSize;

        if (this.$preModalFocusedEl) this.$preModalFocusedEl.trigger('focus');

        this.$preModalFocusedEl = null;
    }

    onModalOpen() {
        $('body').addClass(bodyActiveClass);
    }

    onModalOpened() {
        if (this.pending) {
            this.$modal.one(ModalEvents.loaded, () => {
                if (this.$modal.hasClass('open')) this.setupFocusTrap();
            });
        } else {
            this.setupFocusTrap();
        }

        restrainContentHeight(this.$content);
    }
}

function bindRevealIdTriggers($context) {
    const $root = $context && $context.length ? $context : $(document);

    $root.off('click.modalReveal', '[data-reveal-id]');
    $root.on('click.modalReveal', '[data-reveal-id]', function (e) {
        const targetId = $(this).data('reveal-id');

        if (!targetId) return;

        e.preventDefault();

        const $target = $(`#${targetId}`);
        const modal = $target.data('modalInstance');

        if (modal instanceof Modal) {
            modal.open({ clearContent: false });
        }
    });
}

/**
 * Return an array of modals
 * @param {string} selector
 * @param {Object} [options]
 * @param {string} [options.size]
 * @returns {array}
 */
export default function modalFactory(selector = '[data-reveal]', options = {}) {
    const $modals = $(selector, options.$context);

    const modals = $modals.map((index, element) => {
        const $modal = $(element);
        const instanceKey = 'modalInstance';
        const cachedModal = $modal.data(instanceKey);

        if (cachedModal instanceof Modal) {
            return cachedModal;
        }

        const modal = new Modal($modal, options);

        $modal.data(instanceKey, modal);

        return modal;
    }).toArray();

    bindRevealIdTriggers(options.$context || $(document));

    return modals;
}

/*
 * Return the default page modal
 */
export function defaultModal() {
    return modalFactory('#modal')[0];
}

/*
 * Return the default alert modal
 */
export function alertModal() {
    return modalFactory('#alert-modal')[0];
}

/*
 * Display the given message in the default alert modal
 */
export function showAlertModal(message, options = {}) {
    const modal = alertModal();
    const $cancelBtn = modal.$modal.find('.cancel');
    const $confirmBtn = modal.$modal.find('.confirm');
    const {
        icon = 'error',
        $preModalFocusedEl = null,
        showCancelButton,
        onConfirm,
    } = options;

    if ($preModalFocusedEl) {
        modal.$preModalFocusedEl = $preModalFocusedEl;
    }

    modal.open();
    modal.$modal.find('.alert-icon').hide();

    if (icon === 'error') {
        modal.$modal.find('.error-icon').show();
    } else if (icon === 'warning') {
        modal.$modal.find('.warning-icon').show();
    }

    modal.updateContent(`<span>${message}</span>`);

    if (onConfirm) {
        $confirmBtn.on('click', onConfirm);

        modal.$modal.one(ModalEvents.closed, () => {
            $confirmBtn.off('click', onConfirm);
        });
    }

    if (showCancelButton) {
        $cancelBtn.show();
    } else {
        $cancelBtn.hide();
    }
}
