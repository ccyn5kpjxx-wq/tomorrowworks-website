(() => {
  const projects = {
    gaertner: {
      title: 'Gärtner Karosserie & Lack',
      url: 'https://auto-lackierzentrum.de/',
      image: 'bilder/screenshots/homepages/auto-lackierzentrum-homepage.png',
      mode: 'external',
      label: 'Veröffentlichte Website',
      note: 'Diese Website schützt ihre Inhalte vor Einbettung. Sie können sie sicher in einem neuen Tab öffnen.'
    },
    rizzato: {
      title: 'Rizzato Küchen',
      url: 'https://rizzatokuechen.de/',
      image: 'bilder/screenshots/homepages/rizzato-kuechen-homepage.png',
      mode: 'embed',
      label: 'Interaktive Live-Vorschau',
      note: 'Die externe Website wird erst nach Ihrer Bestätigung geladen. Dabei werden technische Verbindungsdaten an rizzatokuechen.de übertragen.'
    },
    autovermietung: {
      title: 'Autovermietung MOS',
      url: 'https://www.autovermietung-mos.de/mietwagen-vorschau/',
      image: 'bilder/screenshots/homepages/autovermietung-mos-homepage.png',
      mode: 'embed',
      label: 'Interaktive Live-Vorschau',
      note: 'Die externe Website wird erst nach Ihrer Bestätigung geladen. Dabei werden technische Verbindungsdaten an autovermietung-mos.de übertragen.'
    }
  };

  const upgradeDecks = () => {
    document.querySelectorAll('[data-live-deck]').forEach(deck => {
      const tabs = [...deck.querySelectorAll('[data-live-tab]')];
      const panels = [...deck.querySelectorAll('[data-live-panel]')];
      if (!tabs.length || !panels.length) return;

      const select = (projectId, focus = false) => {
        tabs.forEach(tab => {
          const active = tab.dataset.liveTab === projectId;
          tab.setAttribute('aria-selected', String(active));
          tab.tabIndex = active ? 0 : -1;
          if (active && focus) tab.focus();
        });
        panels.forEach(panel => {
          const active = panel.dataset.livePanel === projectId;
          panel.classList.toggle('is-active', active);
          panel.setAttribute('aria-hidden', String(!active));
        });
      };

      const tablist = deck.querySelector('[data-live-tablist]');
      if (tablist) tablist.setAttribute('role', 'tablist');
      tabs.forEach((tab, index) => {
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', `live-panel-${tab.dataset.liveTab}`);
        tab.addEventListener('click', () => select(tab.dataset.liveTab));
        tab.addEventListener('keydown', event => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          let next = index;
          if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = tabs.length - 1;
          else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
          else next = (index + 1) % tabs.length;
          select(tabs[next].dataset.liveTab, true);
        });
      });
      panels.forEach(panel => {
        panel.setAttribute('role', 'tabpanel');
        panel.id = `live-panel-${panel.dataset.livePanel}`;
        panel.setAttribute('aria-labelledby', `live-tab-${panel.dataset.livePanel}`);
      });
      tabs.forEach(tab => { tab.id = `live-tab-${tab.dataset.liveTab}`; });
      deck.classList.add('is-ready');
      select(tabs.find(tab => tab.getAttribute('aria-selected') === 'true')?.dataset.liveTab || tabs[0].dataset.liveTab);
    });
  };

  const createDialog = () => {
    if (typeof HTMLDialogElement === 'undefined') return null;
    const dialog = document.createElement('dialog');
    dialog.className = 'tw-preview-dialog';
    dialog.setAttribute('aria-labelledby', 'tw-preview-heading');
    dialog.innerHTML = `
      <div class="tw-preview-shell">
        <header class="tw-preview-head">
          <div class="tw-preview-title"><small id="tw-preview-label">Live-Vorschau</small><h2 id="tw-preview-heading">Projekt</h2></div>
          <div class="tw-preview-devices" aria-label="Vorschaugröße">
            <button class="tw-preview-control" type="button" data-preview-device="desktop" aria-pressed="true">Desktop</button>
            <button class="tw-preview-control" type="button" data-preview-device="mobile" aria-pressed="false">Mobil</button>
          </div>
          <button class="tw-preview-close" type="button" aria-label="Vorschau schließen">×</button>
        </header>
        <div class="tw-preview-canvas"><div class="tw-preview-viewport" data-preview-viewport></div></div>
        <footer class="tw-preview-foot">
          <p class="tw-preview-status" aria-live="polite"><i></i><span data-preview-status>Website wird vorbereitet</span></p>
          <a class="tw-preview-external" data-preview-external href="#" target="_blank" rel="noopener noreferrer">Website in neuem Tab öffnen <span aria-hidden="true">↗</span></a>
        </footer>
      </div>`;
    document.body.append(dialog);
    return dialog;
  };

  const dialog = createDialog();
  let returnFocus = null;
  if (dialog) {
    const heading = dialog.querySelector('#tw-preview-heading');
    const label = dialog.querySelector('#tw-preview-label');
    const viewport = dialog.querySelector('[data-preview-viewport]');
    const status = dialog.querySelector('[data-preview-status]');
    const external = dialog.querySelector('[data-preview-external]');
    const deviceWrap = dialog.querySelector('.tw-preview-devices');
    const deviceButtons = [...dialog.querySelectorAll('[data-preview-device]')];

    const setDevice = device => {
      viewport.classList.toggle('is-mobile', device === 'mobile');
      deviceButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.previewDevice === device)));
    };
    deviceButtons.forEach(button => button.addEventListener('click', () => setDevice(button.dataset.previewDevice)));

    const clearViewport = () => {
      const iframe = viewport.querySelector('iframe');
      if (iframe) iframe.src = 'about:blank';
      viewport.replaceChildren();
      viewport.classList.remove('is-mobile');
    };

    const openProject = (projectId, trigger) => {
      const project = projects[projectId];
      if (!project) return;
      returnFocus = trigger;
      clearViewport();
      heading.textContent = project.title;
      label.textContent = project.label;
      status.textContent = project.note;
      external.href = project.url;
      setDevice('desktop');
      deviceWrap.hidden = project.mode !== 'embed';

      if (project.mode === 'embed') {
        const consent = document.createElement('div');
        consent.className = 'tw-preview-consent';
        const preview = document.createElement('img');
        preview.src = project.image;
        preview.alt = '';
        const card = document.createElement('div');
        card.className = 'tw-preview-consent-card';
        const cardTitle = document.createElement('b');
        cardTitle.textContent = 'Externe Live-Vorschau laden?';
        const cardText = document.createElement('p');
        cardText.textContent = 'Beim Laden werden Ihre IP-Adresse, Browserdaten und gegebenenfalls Cookies an den Betreiber der externen Website übertragen.';
        const actions = document.createElement('div');
        actions.className = 'tw-preview-consent-actions';
        const loadButton = document.createElement('button');
        loadButton.type = 'button';
        loadButton.className = 'tw-preview-load';
        loadButton.textContent = 'Externe Vorschau laden';
        const privacy = document.createElement('a');
        privacy.href = 'datenschutz.html#live-vorschauen';
        privacy.textContent = 'Datenschutzhinweise';
        actions.append(loadButton, privacy);
        card.append(cardTitle, cardText, actions);
        consent.append(preview, card);
        viewport.append(consent);
        loadButton.addEventListener('click', () => {
          const device = viewport.classList.contains('is-mobile') ? 'mobile' : 'desktop';
          clearViewport();
          setDevice(device);
          const iframe = document.createElement('iframe');
          iframe.title = `${project.title} – interaktive Website-Vorschau`;
          iframe.loading = 'eager';
          iframe.referrerPolicy = 'no-referrer';
          iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
          iframe.src = project.url;
          iframe.addEventListener('load', () => { status.textContent = 'Externe Website geladen · native Formularübermittlungen sind in der Einbettung eingeschränkt.'; }, {once:true});
          viewport.append(iframe);
        }, {once:true});
      } else {
        const staticView = document.createElement('div');
        staticView.className = 'tw-preview-static';
        const image = document.createElement('img');
        image.src = project.image;
        image.alt = `Startseite von ${project.title}`;
        const card = document.createElement('div');
        card.className = 'tw-preview-static-card';
        const cardTitle = document.createElement('b');
        cardTitle.textContent = 'Geschützte Einbettung';
        const cardText = document.createElement('p');
        cardText.textContent = project.note;
        card.append(cardTitle, cardText);
        staticView.append(image, card);
        viewport.append(staticView);
      }
      dialog.showModal();
      dialog.querySelector('.tw-preview-close').focus();
    };

    document.addEventListener('click', event => {
      const trigger = event.target.closest('[data-live-project]');
      if (!trigger || !projects[trigger.dataset.liveProject]) return;
      event.preventDefault();
      openProject(trigger.dataset.liveProject, trigger);
    });
    dialog.querySelector('.tw-preview-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      dialog.close();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && dialog.open) {
        event.preventDefault();
        dialog.close();
      }
    });
    dialog.addEventListener('close', () => {
      clearViewport();
      if (returnFocus?.isConnected) returnFocus.focus();
      returnFocus = null;
    });
  }

  upgradeDecks();
})();
