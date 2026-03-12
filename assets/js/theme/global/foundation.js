// eslint-disable-next-line import/no-cycle
import modalFactory from './modal';
import revealCloseFactory from './reveal-close';
import initTabs from '../common/tabs';
import initDropdowns from '../common/dropdown';

export default function ($element) {
    initTabs($element);
    initDropdowns($element);

    modalFactory('[data-reveal]', { $context: $element });
    revealCloseFactory('[data-reveal-close]', { $context: $element });
}
