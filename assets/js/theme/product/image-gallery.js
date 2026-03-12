export default class ImageGallery {
    constructor($gallery) {
        this.$mainImage = $gallery.find('[data-image-gallery-main]');
        this.$mainImageNested = $gallery.find('[data-main-image]');
        this.$selectableImages = $gallery.find('[data-image-gallery-item]');
        this.currentImage = {};
    }

    init() {
        this.bindEvents();
        this.setImageZoom();
    }

    setMainImage(imgObj) {
        this.currentImage = { ...imgObj };

        this.setActiveThumb();
        this.swapMainImage();
    }

    setAlternateImage(imgObj) {
        if (!this.savedImage) {
            this.savedImage = {
                mainImageUrl: this.$mainImage.find('img').attr('src'),
                zoomImageUrl: this.$mainImage.attr('data-zoom-image'),
                mainImageSrcset: this.$mainImage.find('img').attr('srcset'),
                $selectedThumb: this.currentImage.$selectedThumb,
            };
        }
        this.setMainImage(imgObj);
    }

    restoreImage() {
        if (this.savedImage) {
            this.setMainImage(this.savedImage);
            delete this.savedImage;
        }
    }

    selectNewImage(e) {
        e.preventDefault();
        const $target = $(e.currentTarget);
        const imgObj = {
            mainImageUrl: $target.attr('data-image-gallery-new-image-url'),
            zoomImageUrl: $target.attr('data-image-gallery-zoom-image-url'),
            mainImageSrcset: $target.attr('data-image-gallery-new-image-srcset'),
            $selectedThumb: $target,
            mainImageAlt: $target.children().first().attr('alt'),
        };
        this.setMainImage(imgObj);
    }

    setActiveThumb() {
        this.$selectableImages.removeClass('is-active');
        if (this.currentImage.$selectedThumb) {
            this.currentImage.$selectedThumb.addClass('is-active');
        }
    }

    swapMainImage() {
        const $img = this.$mainImage.find('img');

        if (this.currentImage.mainImageUrl) {
            $img.attr('src', this.currentImage.mainImageUrl);
        }
        if (this.currentImage.mainImageSrcset) {
            $img.attr('srcset', this.currentImage.mainImageSrcset);
        }

        this.$mainImage.attr('data-zoom-image', this.currentImage.zoomImageUrl);
        this.$mainImageNested.attr({
            alt: this.currentImage.mainImageAlt,
            title: this.currentImage.mainImageAlt,
        });

        if (this._zoomImg) {
            const zoomUrl = this.currentImage.zoomImageUrl;
            if (zoomUrl) {
                this._zoomImg.src = zoomUrl;
            } else {
                this._zoomImg.removeAttribute('src');
            }
        }
    }

    setImageZoom() {
        const container = this.$mainImage[0];
        if (!container) return;

        const zoomImg = document.createElement('img');
        zoomImg.className = 'productView-zoomImage';
        zoomImg.setAttribute('aria-hidden', 'true');
        zoomImg.alt = '';

        const zoomSrc = this.$mainImage.attr('data-zoom-image');
        if (zoomSrc) zoomImg.src = zoomSrc;

        container.style.position = 'relative';
        container.style.overflow = 'hidden';
        container.appendChild(zoomImg);
        this._zoomImg = zoomImg;
        this._zoomContainer = container;

        this._onMouseEnter = () => zoomImg.classList.add('is-zooming');
        this._onMouseLeave = () => zoomImg.classList.remove('is-zooming');
        this._onMouseMove = (e) => {
            const rect = container.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            zoomImg.style.transformOrigin = `${x}% ${y}%`;
        };

        container.addEventListener('mouseenter', this._onMouseEnter);
        container.addEventListener('mouseleave', this._onMouseLeave);
        container.addEventListener('mousemove', this._onMouseMove);
    }

    destroy() {
        this.$selectableImages.off('click');

        if (this._zoomContainer) {
            this._zoomContainer.removeEventListener('mouseenter', this._onMouseEnter);
            this._zoomContainer.removeEventListener('mouseleave', this._onMouseLeave);
            this._zoomContainer.removeEventListener('mousemove', this._onMouseMove);
        }

        if (this._zoomImg && this._zoomImg.parentNode) {
            this._zoomImg.parentNode.removeChild(this._zoomImg);
        }
    }

    bindEvents() {
        this.$selectableImages.on('click', this.selectNewImage.bind(this));
    }
}
