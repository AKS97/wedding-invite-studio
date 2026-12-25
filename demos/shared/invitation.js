(() => {
  const revealButton = document.querySelector('[data-reveal]');
  if (revealButton) {
    const hero = revealButton.closest('.hero');
    const detail = document.getElementById(revealButton.getAttribute('aria-controls'));
    const label = revealButton.querySelector('[data-reveal-label]');
    const openLabel = label.textContent;

    revealButton.addEventListener('click', () => {
      const open = detail.hidden;
      detail.hidden = !open;
      hero.classList.toggle('is-revealed', open);
      revealButton.setAttribute('aria-expanded', String(open));
      label.textContent = open ? revealButton.dataset.closeLabel : openLabel;
    });
    revealButton.hidden = false;
  }

  const tabList = document.querySelector('[data-event-tabs]');
  if (tabList) {
    const tabs = Array.from(tabList.querySelectorAll('a'), (tab) => ({
      tab,
      panel: document.getElementById(tab.hash.slice(1)),
    }));

    function selectTab(index, focus = false) {
      tabs.forEach(({ tab, panel }, position) => {
        const selected = position === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panel.hidden = !selected;
      });
      if (focus) tabs[index].tab.focus();
    }

    function linkedTab() {
      const target = document.getElementById(window.location.hash.slice(1));
      return tabs.findIndex(({ panel }) => target && panel.contains(target));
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
        selectTab(index);
      });

      tab.addEventListener('keydown', (event) => {
        const keys = {
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
          ' ': index,
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        selectTab(keys[event.key], true);
      });
    });

    selectTab(Math.max(0, linkedTab()));
    window.addEventListener('hashchange', () => {
      const index = linkedTab();
      if (index >= 0) selectTab(index);
    });
  }

  const form = document.querySelector('[data-rsvp]');
  const attendance = form.elements.attendance;
  const functions = form.querySelector('fieldset');
  const status = form.querySelector('[role="status"]');

  function showFunctionChoices() {
    const attending = attendance.value === 'yes';
    functions.disabled = !attending;
    functions.hidden = !attending;
    status.textContent = '';
  }

  attendance.addEventListener('change', showFunctionChoices);
  form.addEventListener('input', () => { status.textContent = ''; });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const selected = new FormData(form).getAll('function').length;
    if (selected > 0) {
      const label = selected === 1 ? 'function' : 'functions';
      status.textContent = `Your RSVP preview includes ${selected} ${label}.`;
      return;
    }
    status.textContent = 'Your RSVP preview is ready.';
  });

  showFunctionChoices();
  form.hidden = false;
})();
