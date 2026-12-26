(() => {
  'use strict';

  const gallery = document.getElementById('gallery');
  const preview = document.querySelector('.library-preview a');
  const narrow = window.matchMedia('(max-width: 540px)');
  const defaultLayout = () => narrow.matches ? 'mobile' : 'desktop';
  const theme = () => document.documentElement.dataset.theme;
  const dimensions = {
    desktop: { width: 1920, height: 1080, variants: [640, 960, 1280] },
    mobile: { width: 864, height: 1872, variants: [432, 648] },
  };

  function source(layout, name, size) {
    const suffix = size ? `-${size}` : '';
    return `public/img/screenshots/${layout}/${name}-${theme()}${suffix}.webp`;
  }

  function updatePreview() {
    for (const element of preview.querySelectorAll('[data-theme-dark]')) {
      element.media = theme() === 'dark' ? element.dataset.themeDark : 'not all';
    }
    preview.href = source(defaultLayout(), 'library');
  }
  updatePreview();
  narrow.addEventListener('change', updatePreview);
  window.addEventListener('papyrus:themechange', updatePreview);
  if (!gallery.showModal) return;

  const screens = [
    { name: 'library', title: 'Library', alt: 'Book covers and reading progress' },
    { name: 'library-close', title: 'Large covers', alt: 'Library with larger book covers', layout: 'desktop' },
    { name: 'dashboard', title: 'Dashboard', alt: 'Current books, goals and weekly activity' },
    { name: 'shelves', title: 'Shelves', alt: 'Themed bookshelves with cover previews', layout: 'desktop' },
    { name: 'details', title: 'Book details', alt: 'Reading progress and details for To the Lighthouse' },
    { name: 'book-edit', title: 'Edit book', alt: 'Editing the description and rating of To the Lighthouse' },
    { name: 'reader', title: 'Reader', alt: 'Opening page of Mrs Dalloway' },
    { name: 'reader-settings', title: 'Reader settings', alt: 'Typography and page layout in the reader' },
    { name: 'annotations', title: 'Annotations', alt: 'Highlighted passages and comments', layout: 'mobile' },
    { name: 'notes', title: 'Notes', alt: 'Reading notes for To the Lighthouse', layout: 'mobile' },
    { name: 'goals', title: 'Goals', alt: 'Progress towards reading goals' },
    { name: 'timer', title: 'Reading timer', alt: 'Reading countdown for To the Lighthouse' },
    { name: 'statistics', title: 'Statistics', alt: 'Monthly reading statistics', layout: 'desktop' },
    { name: 'statistics-activity', title: 'Reading activity', alt: 'Activity heatmap and recent reading sessions' },
    { name: 'catalogs', title: 'Catalogs', alt: 'Available OPDS catalogs' },
    { name: 'gutenberg', title: 'Project Gutenberg', alt: 'Search results for Edith Wharton in Project Gutenberg' },
    { name: 'classics', title: 'Modern Classics', alt: 'The Art of Living collection in Modern Classics' },
    { name: 'settings', title: 'Settings', alt: 'Settings menu', layout: 'mobile' },
    { name: 'reading-preferences', desktopName: 'settings', title: 'Reading preferences', alt: 'Reading preferences with a page preview' },
    { name: 'appearance', title: 'Appearance', alt: 'Theme and page alignment settings', layout: 'desktop' },
  ];
  const layouts = gallery.querySelectorAll('button[data-layout]');
  const stage = gallery.querySelector('.gallery-stage');
  const image = stage.querySelector('img');
  const original = gallery.querySelector('.gallery-original');
  const thumbs = gallery.querySelector('.gallery-thumbs');
  const title = gallery.querySelector('.gallery-caption strong');
  const count = gallery.querySelector('.gallery-caption span');
  let layout;
  let slides = [];
  let index = 0;

  function filename(slide) {
    return layout === 'desktop' && slide.desktopName ? slide.desktopName : slide.name;
  }

  function updateImageSize() {
    if (!gallery.open) return;
    const { width, height } = dimensions[layout];
    const available = Math.min(stage.clientWidth, stage.clientHeight * width / height, width);
    image.sizes = Math.ceil(available) + 'px';
  }
  new ResizeObserver(updateImageSize).observe(stage);

  function imageSources(name) {
    if (name === 'library') {
      // Reuse the preview's versioned URLs so opening the same size hits the cache.
      return preview.querySelector(`[data-preview="${layout}-${theme()}"]`).srcset;
    }
    const { width, variants } = dimensions[layout];
    const candidates = variants.map(size => `${source(layout, name, size)} ${size}w`);
    candidates.push(`${source(layout, name)} ${width}w`);
    return candidates.join(', ');
  }

  function select(next) {
    index = (next + slides.length) % slides.length;
    const slide = slides[index];
    const name = filename(slide);
    title.textContent = slide.title;
    count.textContent = `${index + 1} / ${slides.length}`;
    original.href = source(layout, name);
    image.alt = slide.alt;
    updateImageSize();
    image.srcset = imageSources(name);
    image.src = original.href;

    const current = thumbs.querySelector('[aria-current]');
    if (current) {
      current.removeAttribute('aria-current');
      current.tabIndex = -1;
    }
    const selected = thumbs.children[index];
    selected.setAttribute('aria-current', 'true');
    selected.tabIndex = 0;
    if (thumbs.contains(document.activeElement)) selected.focus({ preventScroll: true });
    thumbs.scrollLeft = selected.offsetLeft - (thumbs.clientWidth - selected.offsetWidth) / 2;
  }

  function showLayout(next, name = 'library') {
    layout = next;
    thumbs.dataset.layout = layout;
    for (const button of layouts) {
      button.setAttribute('aria-pressed', String(button.dataset.layout === layout));
    }
    slides = screens.filter(screen => !screen.layout || screen.layout === layout);
    thumbs.replaceChildren(...slides.map((slide, position) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.tabIndex = -1;
      button.title = slide.title;
      const thumbnail = layout === 'desktop' ? new Image(192, 108) : new Image(72, 156);
      thumbnail.alt = slide.title;
      thumbnail.src = source(layout, 'thumbs/' + filename(slide));
      button.append(thumbnail);
      button.addEventListener('click', () => select(position));
      return button;
    }));
    select(Math.max(0, slides.findIndex(slide => slide.name === name)));
  }

  for (const button of layouts) {
    button.addEventListener('click', () => showLayout(button.dataset.layout, slides[index].name));
  }
  window.addEventListener('papyrus:themechange', () => {
    if (gallery.open) showLayout(layout, slides[index].name);
  });
  gallery.querySelector('.gallery-previous').addEventListener('click', () => select(index - 1));
  gallery.querySelector('.gallery-next').addEventListener('click', () => select(index + 1));
  gallery.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const positions = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: slides.length - 1 };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    select(positions[event.key]);
  });

  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const distance = end.clientX - start.clientX;
    if (Math.abs(distance) > Math.max(40, Math.abs(end.clientY - start.clientY))) {
      select(index + (distance < 0 ? 1 : -1));
    }
    start = null;
  });

  function openGallery() {
    gallery.showModal();
    showLayout(defaultLayout());
  }
  preview.setAttribute('aria-haspopup', 'dialog');
  preview.setAttribute('aria-controls', gallery.id);
  preview.querySelector('.gallery-link').hidden = false;
  preview.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openGallery();
  });
  gallery.querySelector('.gallery-close').addEventListener('click', () => gallery.close());
  stage.addEventListener('click', event => {
    if (event.target === stage) gallery.close();
  });
  gallery.addEventListener('close', () => {
    if (location.hash === '#screenshots') history.replaceState(null, '', location.pathname + location.search);
  });
  if (location.hash === '#screenshots') openGallery();
})();
