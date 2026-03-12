import $ from 'jquery';
import carousel from '../../theme/common/carousel';

describe('carousel', () => {
    const context = {
        carouselArrowAndDotAriaLabel: 'Slide [SLIDE_NUMBER] of [SLIDES_QUANTITY]',
        carouselActiveDotAriaLabel: 'Current slide',
        carouselContentAnnounceMessage: 'Slide [SLIDE_NUMBER] of [SLIDES_QUANTITY]',
    };

    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('should add carousel-scroll wrapper and dots when carousel has more than one slide', () => {
        const $fixture = $("<section class='heroCarousel' data-slick='{}'>\
            <a href='' data-hero-slide='0'>\
                <div class='heroCarousel-slide heroCarousel-slide--first'>\
                    <div class='heroCarousel-image-wrapper'>\
                        <img class='heroCarousel-image' alt='Slide 1'>\
                    </div>\
                </div>\
            </a>\
            <a href='' data-hero-slide='1'>\
                <div class='heroCarousel-slide'>\
                    <div class='heroCarousel-image-wrapper'>\
                        <img class='heroCarousel-image'>\
                    </div>\
                </div>\
            </a>\
        </section>");
        document.body.appendChild($fixture[0]);

        carousel(context);

        expect($fixture.find('.carousel-scroll').length).toBe(1);
        expect($fixture.find('.carousel-dots').length).toBe(1);
        expect($fixture.find('.carousel-arrow').length).toBe(2);
        expect($fixture.find('.carousel-slide').length).toBe(2);
    });

    it('should add carousel-scroll wrapper but no dots when carousel has one slide', () => {
        const $fixture = $("<section class='heroCarousel' data-slick='{}'>\
            <a href='' data-hero-slide='0'>\
                <div class='heroCarousel-slide heroCarousel-slide--first'>\
                    <div class='heroCarousel-image-wrapper'>\
                        <img class='heroCarousel-image' alt='Slide 1'>\
                    </div>\
                </div>\
            </a>\
        </section>");
        document.body.appendChild($fixture[0]);

        carousel(context);

        expect($fixture.find('.carousel-scroll').length).toBe(1);
        expect($fixture.find('.carousel-dots').length).toBe(0);
        expect($fixture.find('.carousel-arrow').length).toBe(0);
        expect($fixture.find('.carousel-slide').length).toBe(1);
    });
});
