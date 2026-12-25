(() => {
  const pavilion = document.querySelector('[data-pavilion]');
  const unfoldButton = document.querySelector('button[data-unfold]');
  const unfoldLabel = unfoldButton?.querySelector('[data-unfold-label]');
  const sealButton = pavilion?.querySelector('button[data-stage-unfold]');

  if (pavilion && unfoldButton && unfoldLabel) {
    function setPavilionOpen(isOpen) {
      pavilion.classList.toggle('is-folded', !isOpen);
      pavilion.classList.toggle('is-open', isOpen);
      unfoldButton.setAttribute('aria-expanded', String(isOpen));
      unfoldLabel.textContent = isOpen ? 'Fold the invitation' : 'Unfold the invitation';

      if (sealButton) {
        sealButton.setAttribute('aria-expanded', String(isOpen));
        sealButton.hidden = isOpen;
      }
    }

    setPavilionOpen(false);
    unfoldButton.hidden = false;

    unfoldButton.addEventListener('click', () => {
      setPavilionOpen(!pavilion.classList.contains('is-open'));
    });

    sealButton?.addEventListener('click', () => {
      unfoldButton.focus({ preventScroll: true });
      setPavilionOpen(true);
    });
  }

  const tabList = document.querySelector('[data-event-tabs]');
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll('a[href^="#"]'), (tab) => ({
    tab,
    panel: document.getElementById(tab.hash.slice(1)),
  })).filter(({ tab, panel }) => tab.id && panel);

  if (!tabs.length) return;

  function selectedHashIndex() {
    return tabs.findIndex(({ tab }) => tab.hash === window.location.hash);
  }

  function activateTab(index, moveFocus = false) {
    tabs.forEach(({ tab, panel }, tabIndex) => {
      const selected = index === tabIndex;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
    });

    if (moveFocus) tabs[index].tab.focus();
  }

  tabList.setAttribute('role', 'tablist');

  tabs.forEach(({ tab, panel }, index) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;

    tab.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activateTab(index);
    });

    tab.addEventListener('keydown', (event) => {
      let nextIndex;

      switch (event.key) {
        case 'ArrowRight':
          nextIndex = (index + 1) % tabs.length;
          break;
        case 'ArrowLeft':
          nextIndex = (index + tabs.length - 1) % tabs.length;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = tabs.length - 1;
          break;
        case ' ':
          nextIndex = index;
          break;
        default:
          return;
      }

      event.preventDefault();
      activateTab(nextIndex, true);
    });
  });

  activateTab(Math.max(0, selectedHashIndex()));

  window.addEventListener('hashchange', () => {
    const index = selectedHashIndex();
    if (index !== -1) activateTab(index);
  });
})();
