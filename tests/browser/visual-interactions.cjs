// Run with the same Playwright installation as animated-effects.cjs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const playwright = require('playwright');
const root = process.env.THEME_PACKAGE_ROOT || path.resolve(__dirname, '../..');
const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];

for (const engine of engines) test(engine + ' · visual interactions', async t => {
  const browser = await playwright[engine].launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://theme.test') return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: `
      <!doctype html><link rel="stylesheet" href="/src/css/theme.css">
      <div id="countdown-widget"></div>
      <form><div class="carousel" data-ct-autoplay><div class="carousel-inner">
        <div class="carousel-slide active">A</div><div class="carousel-slide">B</div>
        <div class="carousel-slide">C</div>
      </div></div></form>
      <div data-ct-gallery-manual class="gallery-container">
        <div class="gallery-item" data-tags="one" tabindex="0"></div>
        <div class="gallery-item" data-tags="two"></div>
        <div class="gallery-item" data-tags="two"></div>
      </div>` });
    return route.fulfill({ path: path.join(root, url.pathname) });
  });
  await page.goto('https://theme.test/');
  for (const width of [320, 390, 768, 1200]) {
    await page.setViewportSize({ width, height: 720 });
    await page.evaluate(async () => {
      const { initCountdown, destroyCountdown } = await import('/src/lib/countdown-widget.js');
      const grid = document.querySelector('.gallery-container');
      if (innerWidth <= 480 && grid.firstElementChild.offsetWidth !== grid.clientWidth) {
        throw Error('gallery should use one column at ' + innerWidth);
      }
      const eventDate = new Date(Date.now() + 120.5 * 86400000).toISOString();
      for (const type of ['heart', 'diamond', 'circle', 'star', 'hexagon', 'octagon']) {
        await initCountdown({ config: { eventDate, title: 'Archive', character: { background: { type } } } });
        const box = document.querySelector('.countdown-box');
        const shape = document.querySelector('.shape-container').getBoundingClientRect();
        const digits = [...box.querySelectorAll('.unit')];
        const labels = [...box.querySelectorAll('.separator')];
        if (shape.bottom > box.getBoundingClientRect().top || !shape.width ||
            box.scrollWidth > box.clientWidth || digits[0].textContent !== '120' ||
            digits.some((el, i) => el.offsetTop !== digits[0].offsetTop ||
              el.offsetLeft !== labels[i].offsetLeft || el.scrollWidth > el.clientWidth)) {
          throw Error(type + ' layout at ' + innerWidth);
        }
      }
      const background = { type: 'heart', color: '#00ff00', borderColor: '#ff0000' };
      await initCountdown({ config: { eventDate, character: { background } } });
      if (getComputedStyle(document.querySelector('.shape-content')).backgroundColor !== 'rgb(0, 255, 0)' ||
          getComputedStyle(document.querySelector('.shape-container')).backgroundColor !== 'rgb(255, 0, 0)') {
        throw Error('heart fill and rim');
      }
      await initCountdown({ config: { eventDate: new Date(1).toISOString(), completedMessage: 'Online' } });
      if (document.querySelector('.completed-message')?.textContent !== 'Online') throw Error('completion');
      destroyCountdown();
    });
  }
  for (const reduced of [false, true]) {
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await page.evaluate(async reduced => {
      const { initCarousel } = await import('/src/lib/carousel.js');
      const { initGallery, Lightbox } = await import('/src/lib/gallery.js');
      const { Toast } = await import('/src/lib/toast.js');
      const { showToast } = await import('/src/lib/components.js');
      const check = (pass, msg) => { if (!pass) throw Error(msg); };
      const form = document.querySelector('form');
      let submitted = false;
      form.onsubmit = e => { e.preventDefault(); submitted = true; };
      const previous = initCarousel();
      const carousel = initCarousel();
      previous.destroy();
      check(form.querySelectorAll('.carousel-control').length === 2 &&
        form.querySelectorAll('.carousel-dot').length === 3, 'one carousel owner');
      for (const selector of ['.carousel-next', '.carousel-prev', '.carousel-dot']) {
        form.querySelector(selector).click();
      }
      check(!submitted, 'carousel submitted form');
      const first = carousel.currentIndex;
      const height = carousel.inner.offsetHeight;
      carousel.next();
      carousel.prev();
      carousel.prev();
      check(carousel.currentIndex === (first + 2) % 3, 'wrap');
      check(carousel.inner.offsetHeight === height && height > 0, 'carousel footprint');
      check(carousel.inner.querySelectorAll('.outgoing[inert]').length === (reduced ? 0 : 1), 'outgoing');
      carousel.destroy();
      check(!document.querySelector('.outgoing, .carousel-slide[inert]'), 'clean fade');

      const cards = [...document.querySelectorAll('.gallery-item')];
      const images = cards.map((card, i) => {
        const image = new Image();
        image.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"/>';
        card.replaceChildren(image);
        return { src: image.src, caption: 'Image ' + i };
      });
      const gallery = initGallery();
      gallery.filter('two');
      check(!cards[0].offsetWidth && gallery.getImages().length === 2, 'immediate reflow');
      check(cards[1].getAnimations().some(a => a instanceof Animation) === !reduced, 'move');
      gallery.filter('all');
      gallery.filter('one');
      check(gallery.getImages().length === 1 && !cards[1].offsetWidth, 'rapid filter');
      gallery.filter('all');
      gallery.openLightbox(0);
      gallery.navigateLightbox(1);
      check(document.querySelector('.lightbox-image').getAnimations().some(a => a.effect.getKeyframes()
        .some(frame => frame.scale)) === !reduced, 'gallery navigation');
      gallery.closeLightbox();
      const box = new Lightbox(null);
      const viewer = document.getElementById(box.config.lightboxId);
      check(gallery.config.lightboxId !== box.config.lightboxId &&
        document.querySelectorAll('.lightbox').length === 2, 'separate viewers');
      check(viewer.matches('[role="dialog"][aria-modal="true"][aria-label]'), 'viewer semantics');
      document.body.style.overflow = 'clip';
      cards[0].focus();
      box.setImages(images);
      box.open(0);
      const close = viewer.querySelector('.lightbox-close');
      const next = viewer.querySelector('.lightbox-next');
      check(document.activeElement === close, 'viewer initial focus');
      const key = (key, shiftKey = false) => document.activeElement.dispatchEvent(
        new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }));
      check(!key('Tab', true) && document.activeElement === next, 'backward focus wrap');
      check(!key('Tab') && document.activeElement === close, 'forward focus wrap');
      next.click();
      box.navigate(1);
      const caption = viewer.querySelector('.lightbox-caption');
      check(caption.textContent === 'Image 2' && caption.getAnimations().length === (reduced ? 0 : 1),
        'caption ' + caption.textContent + ' animations=' + caption.getAnimations().length + ' reduced=' + reduced);
      key('Escape');
      check(!box.isOpen && document.activeElement === cards[0] && document.body.style.overflow === 'clip',
        'restore viewer focus and scroll');
      box.open(0);
      gallery.openLightbox(0);
      check(!box.isOpen && gallery.lightboxOpen, 'only one active viewer');
      box.destroy();
      key('ArrowRight');
      check(gallery.currentImageIndex === 1 && document.querySelectorAll('.lightbox.active').length === 1,
        'gallery survives standalone cleanup');
      gallery.destroy();
      check(document.activeElement === cards[0] && document.body.style.overflow === 'clip' &&
        !document.querySelector('.lightbox'), 'gallery cleanup');
      document.body.style.overflow = '';

      const reference = document.createElement('div');
      reference.style.border = '1px solid var(--panel-edge)';
      document.body.append(reference);
      const neutral = getComputedStyle(reference).borderLeftColor;
      const checkPanel = node => {
        const style = getComputedStyle(node);
        const edge = style.borderTopColor;
        check(edge !== neutral, node.className + ' lost status outline');
        for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
          check(style['border' + side + 'Width'] === '1px' &&
            style['border' + side + 'Color'] === edge, node.className + ' uneven ' + side +
              ' (' + style.borderTop + ' vs ' + edge + ', reduced=' + reduced + ')');
        }
        for (const pseudo of ['::before', '::after']) {
          check(getComputedStyle(node, pseudo).content === 'none', node.className + ' extra decoration');
        }
        return edge;
      };
      const outlines = new Map();
      const labels = new Set();
      for (const type of ['success', 'info', 'warning', 'error']) {
        const alert = document.createElement('div');
        const label = document.createElement('strong');
        label.textContent = type;
        alert.append(label, ' Message');
        const managed = showToast({ type, title: type, message: 'Ready', duration: 800 });
        outlines.set(type, checkPanel(managed));
        const titleColor = getComputedStyle(managed.querySelector('.toast-header')).color;
        labels.add(titleColor);
        for (const variant of [type, 'alert-' + type]) {
          alert.className = 'alert ' + variant;
          document.body.append(alert);
          check(checkPanel(alert) === outlines.get(type), variant + ' outline mismatch');
          check(getComputedStyle(label).color === titleColor, variant + ' label color');
          check(getComputedStyle(alert).color !== titleColor, variant + ' body color');
          alert.remove();
        }
      }
      check(labels.size === 4, 'distinct status colors');
      check(new Set(outlines.values()).size === 4, 'distinct status outlines');
      const toast = Toast.info('Signal', { duration: 800 });
      checkPanel(Toast.show('Ready', { duration: 800 }));
      for (const type of ['info', 'success', 'error']) {
        const node = type === 'info' ? toast : Toast[type]('Signal', { duration: 800 });
        check(checkPanel(node) === outlines.get(type), type + ' standalone outline mismatch');
      }
      reference.remove();
      check(toast.getAnimations().some(a => a.transitionProperty === 'opacity') === !reduced, 'entry');
    }, reduced);
    await page.waitForSelector('.corrupted-toast, .toast', { state: 'detached', timeout: 3000 });
  }
  assert.deepEqual(errors, []);
});
