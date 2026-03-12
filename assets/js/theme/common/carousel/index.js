/**
 * Scroll-snap carousel — replaces Slick Carousel
 * Minimal JS for dots, arrows, autoplay; CSS handles layout via scroll-snap
 */
import { throttle } from 'lodash';
import updateTextWithLiveData from './utils/updateTextWithLiveData';
import tooltipSetup from './utils/tooltipSetup';

const SLIDE_SELECTORS = {
    heroCarousel: '[data-hero-slide]',
    productCarousel: '[data-product-slide]',
    'productView-thumbnails': '.productView-thumbnail',
};

const ACTIVE_CLASS = 'carousel-slide-active';

// No-op exports for backward compatibility with quick-view (which previously used Slick events)
export const setCarouselState = () => {};
export const onSlickCarouselChange = () => {};
export const onUserCarouselChange = () => {};

function getSlideSelector($carousel) {
    if ($carousel.hasClass('heroCarousel')) return SLIDE_SELECTORS.heroCarousel;
    if ($carousel.hasClass('productCarousel')) return SLIDE_SELECTORS.productCarousel;
    if ($carousel.hasClass('productView-thumbnails')) return SLIDE_SELECTORS['productView-thumbnails'];
    return null;
}

function parseConfig($el) {
    try {
        const raw = $el.attr('data-slick');
        return raw ? JSON.parse(raw.replace(/'/g, '"')) : {};
    } catch {
        return {};
    }
}

function getActiveIndex($scroll, $slides) {
    const scrollLeft = $scroll.scrollLeft();
    const containerWidth = $scroll[0].clientWidth;
    let activeIdx = 0;
    let minDist = Infinity;

    $slides.each((idx, slide) => {
        const $slide = $(slide);
        const slideLeft = $slide.position().left + $scroll.scrollLeft();
        const slideWidth = $slide.outerWidth();
        const slideCenter = slideLeft + slideWidth / 2;
        const viewportCenter = scrollLeft + containerWidth / 2;
        const dist = Math.abs(slideCenter - viewportCenter);
        if (dist < minDist) {
            minDist = dist;
            activeIdx = idx;
        }
    });

    return activeIdx;
}

function scrollToSlide($scroll, $slides, index) {
    const $target = $slides.eq(index);
    if ($target.length) {
        $target[0].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    }
}

function updateAnnouncement($parent, activeIdx, total, context) {
    const $el = $('[data-carousel-content-change-message]', $parent);
    if ($el.length && context?.carouselContentAnnounceMessage) {
        if (!$el.attr('aria-live')) {
            $el.attr({ 'aria-live': 'polite', 'aria-atomic': 'true' });
        }
        $el.text(updateTextWithLiveData(context.carouselContentAnnounceMessage, activeIdx + 1, total));
    }
}

function updateDots($dots, activeIdx, total, context) {
    if (!$dots?.length || total < 2) return;
    $dots.find('button').each((idx, btn) => {
        const $btn = $(btn);
        const label = updateTextWithLiveData(
            context?.carouselArrowAndDotAriaLabel || '',
            idx + 1,
            total,
        );
        const activeLabel = idx === activeIdx ? `, ${context?.carouselActiveDotAriaLabel || ''}` : '';
        $btn.attr({
            'aria-label': label + activeLabel,
            'aria-current': idx === activeIdx ? 'true' : null,
        });
        tooltipSetup($btn);
    });
}

function updateArrows($prev, $next, activeIdx, total, infinite, context) {
    if (!$prev?.length || !$next?.length || total < 2) return;
    const prevNum = activeIdx === 0 ? total : activeIdx;
    const nextNum = activeIdx === total - 1 ? 1 : activeIdx + 2;
    const label = context?.carouselArrowAndDotAriaLabel || '';
    $prev.attr({
        'aria-label': updateTextWithLiveData(label, prevNum, total),
        'aria-disabled': !infinite && activeIdx === 0 ? 'true' : null,
        tabindex: !infinite && activeIdx === 0 ? -1 : 0,
    });
    $next.attr({
        'aria-label': updateTextWithLiveData(label, nextNum, total),
        'aria-disabled': !infinite && activeIdx === total - 1 ? 'true' : null,
        tabindex: !infinite && activeIdx === total - 1 ? -1 : 0,
    });
    tooltipSetup($prev);
    tooltipSetup($next);
}

function initCarousel($carousel, context) {
    const slideSelector = getSlideSelector($carousel);
    if (!slideSelector) return;

    const $slides = $carousel.find(slideSelector);
    const slideCount = $slides.length;
    if (slideCount === 0) return;

    const config = parseConfig($carousel);

    // Build scroll container and move slides
    const $scroll = $('<div class="carousel-scroll" role="region" aria-roledescription="carousel"></div>');
    $slides.addClass('carousel-slide').appendTo($scroll);

    // Product carousel columns from responsive config
    const responsive = config.responsive || [];
    // Slick mobileFirst: breakpoint 800 = "when width <= 800"; for 801+ use largest breakpoint's settings
    const desktop = responsive.reduce((best, r) => (r.breakpoint > (best?.breakpoint ?? 0) ? r : best), null);
    const columns = desktop?.settings?.slidesToShow ?? config.slidesToShow ?? 6;
    $carousel.css('--carousel-columns', columns);

    const isHero = $carousel.hasClass('heroCarousel');
    const isProductCarousel = $carousel.hasClass('productCarousel');
    const isThumbnails = $carousel.hasClass('productView-thumbnails');

    // Wrap scroll in positioning context for arrows
    const $wrap = $('<div class="carousel-wrapper"></div>');
    $scroll.appendTo($wrap);
    $carousel.prepend($wrap);

    let autoplayTimer = null;
    const autoplaySpeed = config.autoplaySpeed ?? 5000;
    const autoplay = config.autoplay && isHero && slideCount > 1;

    const $parent = isThumbnails ? $carousel.closest('.productView-images') : $carousel;
    const total = slideCount;

    const updateState = () => {
        const activeIdx = getActiveIndex($scroll, $slides);
        $slides.removeClass(ACTIVE_CLASS).eq(activeIdx).addClass(ACTIVE_CLASS);

        updateAnnouncement($parent, activeIdx, total, context);
        const $dots = $carousel.find('.carousel-dots');
        const $prev = $carousel.find('.carousel-arrow--prev');
        const $next = $carousel.find('.carousel-arrow--next');
        updateDots($dots, activeIdx, total, context);
        updateArrows($prev, $next, activeIdx, total, config.infinite !== false, context);

        // Hero: handle image load / aspect ratio on active slide change
        if (isHero) {
            const $active = $slides.eq(activeIdx);
            const $img = $active.find('.heroCarousel-image');
            if ($img.length) {
                const imgEl = $img[0];
                if (imgEl?.complete && imgEl.naturalHeight > 1) {
                    const ratio = imgEl.naturalHeight / imgEl.naturalWidth;
                    $active.removeClass('is-vertical-image-type is-square-image-type');
                    if (ratio > 1.2) $active.addClass('is-vertical-image-type');
                    else if (ratio > 0.8 && ratio <= 1.2) $active.addClass('is-square-image-type');
                }
            }
        }
    };

    const onScroll = throttle(updateState, 100);

    $scroll.on('scroll', onScroll);

    // Arrows and dots only when multiple slides
    if (slideCount > 1 && (isHero || isProductCarousel)) {
        const showArrows = config.arrows !== false;
        if (showArrows) {
            const $prev = $('<button type="button" class="carousel-arrow carousel-arrow--prev" aria-label=""></button>');
            const $next = $('<button type="button" class="carousel-arrow carousel-arrow--next" aria-label=""></button>');
            $prev.on('click', () => {
                const idx = getActiveIndex($scroll, $slides);
                scrollToSlide($scroll, $slides, Math.max(0, idx - 1));
            });
            $next.on('click', () => {
                const idx = getActiveIndex($scroll, $slides);
                scrollToSlide($scroll, $slides, Math.min(total - 1, idx + 1));
            });
            $wrap.append($prev).append($next);
        }

        if (config.dots !== false) {
            const $dotsList = $('<ul class="carousel-dots"></ul>');
            for (let i = 0; i < total; i++) {
                $dotsList.append('<li><button type="button" data-carousel-dot></button></li>');
            }
            $dotsList.on('click', '[data-carousel-dot]', function (e) {
                const idx = $(this).parent().index();
                scrollToSlide($scroll, $slides, idx);
            });
            $carousel.append($dotsList);
        }

        // Play/pause for hero
        if (isHero && $carousel.find('[data-play-pause-button]').length) {
            const $btn = $carousel.find('[data-play-pause-button]');
            $btn.on('click', function () {
                const paused = $(this).data('paused');
                $(this).data('paused', !paused);
                if (paused) {
                    startAutoplay();
                    $btn.text(context?.carouselPlayPauseButtonPause || 'Pause')
                        .attr('aria-label', context?.carouselPlayPauseButtonAriaPause || 'Pause');
                } else {
                    stopAutoplay();
                    $btn.text(context?.carouselPlayPauseButtonPlay || 'Play')
                        .attr('aria-label', context?.carouselPlayPauseButtonAriaPlay || 'Play');
                }
            });
        }
    }

    function startAutoplay() {
        stopAutoplay();
        if (!autoplay) return;
        autoplayTimer = setInterval(() => {
            const idx = getActiveIndex($scroll, $slides);
            const next = idx >= total - 1 ? 0 : idx + 1;
            scrollToSlide($scroll, $slides, next);
        }, autoplaySpeed);
    }

    function stopAutoplay() {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    }

    $carousel.on('keydown', (e) => {
        if (e.which === 37) {
            e.preventDefault();
            const idx = getActiveIndex($scroll, $slides);
            scrollToSlide($scroll, $slides, Math.max(0, idx - 1));
        } else if (e.which === 39) {
            e.preventDefault();
            const idx = getActiveIndex($scroll, $slides);
            scrollToSlide($scroll, $slides, Math.min(total - 1, idx + 1));
        }
    });

    if (autoplay) startAutoplay();

    // Pause on hover (hero)
    if (isHero && autoplay) {
        $carousel.on('mouseenter', stopAutoplay);
        $carousel.on('mouseleave', startAutoplay);
    }

    // Initial state
    updateState();

    // Store for cleanup if needed
    $carousel.data('carousel-cleanup', () => {
        stopAutoplay();
        $scroll.off('scroll', onScroll);
    });
}

export function init($scope, context) {
    const $root = $scope && $scope.length ? $scope : $(document);
    $root.find('[data-slick]').each((_, el) => {
        const $el = $(el);
        if (!$el.data('carousel-initialized')) {
            $el.data('carousel-initialized', true);
            $el.addClass('carousel-initialized');
            initCarousel($el, context);
        }
    });
}

export default function (context) {
    init($(document), context);
}
