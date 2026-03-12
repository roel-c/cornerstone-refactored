const linkEl = document.querySelector('link[href*="fonts.googleapis.com/css"]');

if (linkEl && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
        document.documentElement.classList.add('fonts-loaded');
    });
}
