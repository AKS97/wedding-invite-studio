(() => {
  const cards = Array.from(document.querySelectorAll('.design-card'));
  const designs = new Map(cards.map((card) => {
    const link = card.querySelector('[data-preview]');
    const whatsapp = card.querySelector('[data-whatsapp]');
    return [link.dataset.preview, { link, whatsapp, name: whatsapp.dataset.whatsapp }];
  }));

  const configuredNumber = window.weddingShowcaseSettings?.whatsappNumber;
  if (typeof configuredNumber === 'string' && /^[1-9]\d{6,14}$/.test(configuredNumber)) {
    designs.forEach(({ whatsapp }) => {
      const url = new URL(whatsapp.href);
      url.pathname = `/${configuredNumber}`;
      whatsapp.href = url.href;
    });
  }

  const filters = document.querySelector('[data-filters]');
  const count = document.querySelector('[data-result-count]');
  const buttons = [...filters.querySelectorAll('[data-filter]')];

  function selectFilter(activeButton) {
    const { filter } = activeButton.dataset;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === activeButton)));

    let visibleCount = 0;
    cards.forEach((card) => {
      const visible = filter === 'all' || card.dataset.category === filter;
      card.hidden = !visible;
      if (visible) visibleCount++;
    });

    count.textContent = visibleCount === 1 ? '1 design' : `${visibleCount} designs`;
  }

  buttons.forEach((button) => button.addEventListener('click', () => selectFilter(button)));
  selectFilter(buttons[0]);
  filters.hidden = false;
  count.hidden = false;

  const dialog = document.getElementById('live-preview');
  if (typeof dialog.showModal !== 'function') return;

  const previewTitle = document.getElementById('preview-title');
  const previewWhatsApp = dialog.querySelector('[data-preview-whatsapp]');
  const closeButton = dialog.querySelector('[data-preview-close]');
  const frame = dialog.querySelector('.preview-frame');
  const previewPrefix = '#preview-';
  let returnHash = '#designs';
  let opener = null;
  let previewed = null;

  function selectedPreview() {
    const { hash } = window.location;
    if (!hash.startsWith(previewPrefix)) return null;
    return designs.get(hash.slice(previewPrefix.length)) ?? null;
  }

  function syncPreview() {
    const design = selectedPreview();
    if (!design) {
      if (dialog.open) closePreview();
      return;
    }

    if (design !== previewed) {
      previewTitle.textContent = design.name;
      previewWhatsApp.href = design.whatsapp.href;
      previewWhatsApp.setAttribute('aria-label', `Choose ${design.name} via WhatsApp`);
      frame.title = `${design.name} live wedding invitation preview`;
      frame.src = design.link.href;
      previewed = design;
    }

    if (!dialog.open) {
      document.body.classList.add('preview-open');
      dialog.showModal();
    }
  }

  document.querySelectorAll('[data-preview]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const { preview } = link.dataset;
      if (!designs.has(preview)) return;

      const previousHash = window.location.hash;
      try {
        window.history.replaceState(null, '', `${previewPrefix}${preview}`);
      } catch {
        return;
      }

      event.preventDefault();
      returnHash = previousHash.startsWith(previewPrefix) ? '#designs' : previousHash;
      opener = link;
      syncPreview();
    });
  });

  function closePreview() {
    if (selectedPreview()) {
      const galleryUrl = new URL(window.location.href);
      galleryUrl.hash = returnHash;
      window.history.replaceState(null, '', galleryUrl.href);
    }

    dialog.close();
    document.body.classList.remove('preview-open');
    frame.removeAttribute('src');
    previewed = null;
    (opener ?? document.querySelector('.header-link')).focus({ preventScroll: true });
    opener = null;
  }

  closeButton.addEventListener('click', closePreview);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closePreview();
  });

  window.addEventListener('hashchange', syncPreview);
  window.addEventListener('popstate', syncPreview);
  syncPreview();
})();
