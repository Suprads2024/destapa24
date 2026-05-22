/* =========================================================
   DESTAPA 24 — JS mínimo
   FAQ accordion, año del footer, scroll suave, y panel de Tweaks
   ========================================================= */

(() => {
  // ----- Año del footer
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // ----- FAQ accordion accesible
  document.querySelectorAll('.faq__item').forEach((item) => {
    const btn = item.querySelector('.faq__q');
    const ans = item.querySelector('.faq__a');
    if (!btn || !ans) return;

    // estado inicial: si tiene .is-open, dejar abierto con max-height real
    const setOpen = (open) => {
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      ans.style.maxHeight = open ? ans.scrollHeight + 'px' : '0px';
    };

    setOpen(item.classList.contains('is-open'));

    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      // cerrar otros (acordeón clásico)
      document.querySelectorAll('.faq__item').forEach((other) => {
        if (other !== item) {
          other.classList.remove('is-open');
          const oBtn = other.querySelector('.faq__q');
          const oAns = other.querySelector('.faq__a');
          if (oBtn) oBtn.setAttribute('aria-expanded', 'false');
          if (oAns) oAns.style.maxHeight = '0px';
        }
      });
      setOpen(willOpen);
    });
  });

  // ----- Header: sombra al hacer scroll
  const header = document.querySelector('.header');
  let lastY = window.scrollY;
  const updateHeader = () => {
    const y = window.scrollY;
    if (header) header.style.boxShadow = y > 4 ? '0 4px 18px rgba(11,31,38,.06)' : 'none';
    lastY = y;
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
})();

/* =========================================================
   TWEAKS PANEL (vanilla)
   Toggle desde la barra de herramientas del editor.
   ========================================================= */

(() => {
  /* EDITMODE-BEGIN */
  const TWEAK_DEFAULTS = {
    "palette": "petroleum",
    "font": "grotesk"
  };
  /* EDITMODE-END */

  // Aplica los tweaks al :root
  const applyTweaks = (t) => {
    document.documentElement.setAttribute('data-palette', t.palette);
    document.documentElement.setAttribute('data-font', t.font);
  };

  // Estado actual (intenta leer lo persistido en sessionStorage solo para esta sesión)
  let state = { ...TWEAK_DEFAULTS };
  try {
    const stored = sessionStorage.getItem('__destapa24_tweaks');
    if (stored) state = { ...state, ...JSON.parse(stored) };
  } catch (e) { /* noop */ }
  applyTweaks(state);

  const PALETTES = [
    { id: 'petroleum', label: 'Petróleo + Ámbar', swatch: ['#0B1F26', '#F2A30F', '#E85D2C'] },
    { id: 'midnight',  label: 'Midnight + Amarillo', swatch: ['#0B1738', '#FFD60A', '#FF4D4D'] },
    { id: 'teal',      label: 'Teal + Mostaza',  swatch: ['#0E2F2E', '#F2C14E', '#E85D2C'] },
    { id: 'charcoal',  label: 'Carbón + Naranja', swatch: ['#1A1A1C', '#FF6B1A', '#FF6B1A'] }
  ];
  const FONTS = [
    { id: 'grotesk', label: 'Grotesk', preview: 'Aa' },
    { id: 'serif',   label: 'Serif',   preview: 'Aa' },
    { id: 'mono',    label: 'Sans',    preview: 'Aa' }
  ];

  // Construcción del panel (sólo cuando se activa)
  let panel = null;

  const buildPanel = () => {
    if (panel) return panel;
    panel = document.createElement('aside');
    panel.id = '__tweaks-panel';
    panel.innerHTML = `
      <style>
        #__tweaks-panel {
          position: fixed;
          right: 16px;
          bottom: 96px;
          width: 280px;
          z-index: 9999;
          background: #fff;
          color: #0B1F26;
          border-radius: 14px;
          box-shadow: 0 20px 50px rgba(11,31,38,.22), 0 2px 8px rgba(11,31,38,.08);
          font-family: "Manrope", system-ui, sans-serif;
          overflow: hidden;
          border: 1px solid #E6E1D2;
        }
        @media (min-width: 860px) {
          #__tweaks-panel { bottom: 16px; }
        }
        #__tweaks-panel .tk-hd {
          display:flex; align-items:center; justify-content:space-between;
          padding: 12px 14px;
          border-bottom: 1px solid #E6E1D2;
        }
        #__tweaks-panel .tk-hd b { font-family: "Familjen Grotesk", sans-serif; font-size: .95rem; letter-spacing:-.01em; }
        #__tweaks-panel .tk-x {
          width:24px; height:24px; border-radius:50%; background:#F0EBDF; display:grid; place-items:center;
        }
        #__tweaks-panel .tk-x:hover { background:#E6E1D2; }
        #__tweaks-panel section { padding: 12px 14px; border-bottom: 1px solid #F0EBDF; }
        #__tweaks-panel section:last-child { border-bottom: 0; }
        #__tweaks-panel h5 {
          margin: 0 0 10px;
          font-size: .7rem;
          letter-spacing: .14em;
          text-transform: uppercase;
          font-weight: 700;
          color: #4A5A62;
        }
        #__tweaks-panel .tk-grid {
          display:grid; grid-template-columns: 1fr 1fr; gap:8px;
        }
        #__tweaks-panel button.tk-opt {
          padding: 10px;
          border-radius: 10px;
          border: 1px solid #E6E1D2;
          background: #FCFAF4;
          text-align: left;
          display: grid; gap: 6px;
          cursor: pointer;
          transition: border-color .15s ease, background .15s ease;
        }
        #__tweaks-panel button.tk-opt:hover { background: #F6F2E7; }
        #__tweaks-panel button.tk-opt.is-on { border-color: #0B1F26; background: #fff; box-shadow: 0 0 0 2px rgba(11,31,38,.05); }
        #__tweaks-panel .tk-sw { display:flex; gap:4px; }
        #__tweaks-panel .tk-sw i { width:14px; height:14px; border-radius:4px; display:block; }
        #__tweaks-panel .tk-label { font-size: .78rem; font-weight: 600; color: #0B1F26; }
        #__tweaks-panel button.tk-opt .preview {
          font-family: var(--__tk-prev-font, "Familjen Grotesk", sans-serif);
          font-size: 1.4rem; line-height: 1; font-weight: 600;
        }
        #__tweaks-panel .preview-serif { font-family: "Fraunces", Georgia, serif; }
        #__tweaks-panel .preview-mono  { font-family: "IBM Plex Sans", system-ui, sans-serif; }
        #__tweaks-panel .preview-gro   { font-family: "Familjen Grotesk", sans-serif; }
      </style>

      <div class="tk-hd">
        <b>Tweaks</b>
        <button class="tk-x" type="button" aria-label="Cerrar tweaks">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </div>

      <section data-key="palette">
        <h5>Paleta de color</h5>
        <div class="tk-grid">
          ${PALETTES.map(p => `
            <button type="button" class="tk-opt" data-value="${p.id}">
              <div class="tk-sw">${p.swatch.map(c => `<i style="background:${c}"></i>`).join('')}</div>
              <span class="tk-label">${p.label}</span>
            </button>
          `).join('')}
        </div>
      </section>

      <section data-key="font">
        <h5>Tipografía</h5>
        <div class="tk-grid" style="grid-template-columns: repeat(3, 1fr);">
          ${FONTS.map(f => `
            <button type="button" class="tk-opt" data-value="${f.id}" style="text-align:center; place-items:center;">
              <span class="preview ${f.id === 'serif' ? 'preview-serif' : f.id === 'mono' ? 'preview-mono' : 'preview-gro'}">${f.preview}</span>
              <span class="tk-label">${f.label}</span>
            </button>
          `).join('')}
        </div>
      </section>
    `;
    document.body.appendChild(panel);

    // Wire-up
    panel.querySelector('.tk-x').addEventListener('click', () => {
      hidePanel();
      try { window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*'); } catch (e) {}
    });

    panel.querySelectorAll('section').forEach(sec => {
      const key = sec.dataset.key;
      sec.querySelectorAll('button.tk-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.value;
          state = { ...state, [key]: val };
          applyTweaks(state);
          markActive();
          try { sessionStorage.setItem('__destapa24_tweaks', JSON.stringify(state)); } catch (e) {}
          try { window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { [key]: val } }, '*'); } catch (e) {}
        });
      });
    });

    markActive();
    return panel;
  };

  const markActive = () => {
    if (!panel) return;
    panel.querySelectorAll('section').forEach(sec => {
      const key = sec.dataset.key;
      sec.querySelectorAll('button.tk-opt').forEach(btn => {
        btn.classList.toggle('is-on', btn.dataset.value === state[key]);
      });
    });
  };

  const showPanel = () => { buildPanel().style.display = 'block'; };
  const hidePanel = () => { if (panel) panel.style.display = 'none'; };

  // Protocolo de edit mode — registrar listener PRIMERO, anunciar DESPUÉS
  window.addEventListener('message', (e) => {
    const t = e.data && e.data.type;
    if (t === '__activate_edit_mode') showPanel();
    else if (t === '__deactivate_edit_mode') hidePanel();
  });

  try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch (e) {}
})();
