/* Mobile layout behavior stays separate from the imported application bundle. */
export function initMobileUX({ ui, viewer }) {
  const media = matchMedia('(max-width: 900px)');
  const toggle = document.getElementById('mobile-tools-toggle');
  const tools = document.getElementById('viewer-tools');
  const sheetToggle = document.getElementById('sheet-toggle');
  const panel = document.getElementById('panel');
  const handle = document.getElementById('sheet-handle');
  const stage = document.getElementById('stage');
  const backdrop = document.getElementById('sheet-backdrop');
  const body = document.body;

  function setTools(open, restoreFocus = false) {
    body.classList.toggle('mobile-tools-open', open && media.matches);
    toggle.setAttribute('aria-expanded', String(open && media.matches));
    if (restoreFocus) toggle.focus();
  }
  toggle.addEventListener('click', () => setTools(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('pointerdown', event => {
    if (!tools.contains(event.target) && !toggle.contains(event.target)) setTools(false);
  });
  tools.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.opt) button.setAttribute('aria-pressed', String(button.classList.contains('on')));
    else if (media.matches && !button.hasAttribute('aria-pressed')) setTools(false);
  });

  const originalSheet = ui._setSheet.bind(ui);
  ui._setSheet = open => {
    open = !!open && media.matches;
    originalSheet(open);
    sheetToggle.setAttribute('aria-expanded', String(open));
    sheetToggle.querySelector('.sheet-action').innerHTML = open
      ? 'إخفاء التفاصيل <span aria-hidden="true">↓</span>'
      : 'تفاصيل الوحدة <span aria-hidden="true">↑</span>';
    panel.inert = media.matches && !open;
    stage.inert = open;
    if (!open && media.matches && panel.contains(document.activeElement)) sheetToggle.focus();
    if (open) setTools(false);
  };
  const closeSheet = () => {
    ui._setSheet(false);
    if (media.matches) sheetToggle.focus();
  };
  sheetToggle.addEventListener('click', () => ui._setSheet(!body.classList.contains('sheet-open')));
  backdrop.addEventListener('click', closeSheet);
  document.getElementById('sh-prev').addEventListener('click', () => ui.step(-1));
  document.getElementById('sh-next').addEventListener('click', () => ui.step(1));
  // Drag only the handle, never the canvas: rotating must not change units.
  let startY = null;
  let suppressClick = false;
  handle.addEventListener('pointerdown', event => {
    suppressClick = false;
    if (!event.isPrimary || event.target.closest('.sh-nav')) return;
    startY = event.clientY;
  });
  window.addEventListener('pointerup', event => {
    if (startY === null) return;
    const delta = event.clientY - startY;
    startY = null;
    if (Math.abs(delta) > 30) {
      suppressClick = true;
      ui._setSheet(delta < 0);
    }
  });
  handle.addEventListener('pointercancel', () => { startY = null; });
  handle.addEventListener('click', event => {
    if (suppressClick) {
      event.stopImmediatePropagation();
      event.preventDefault();
      suppressClick = false;
    }
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !media.matches) return;
    if (body.classList.contains('mobile-tools-open')) setTools(false, true);
    if (body.classList.contains('sheet-open')) closeSheet();
  });
  media.addEventListener('change', () => {
    setTools(false);
    ui._setSheet(false);
    viewer.resize();
  });

  // Keep the optical center above the bottom controls, without stretching the canvas.
  const originalResize = viewer.resize.bind(viewer);
  const originalInset = viewer.insetBottom;
  viewer.resize = () => {
    originalResize();
    if (media.matches) {
      viewer.insetBottom = 0;
      const modes = document.querySelector('.modes-wrap');
      const sheetHeight = handle.getBoundingClientRect().height;
      const landscape = innerHeight <= 500;
      const reserve = Math.min(stage.clientHeight * .55, sheetHeight + (landscape ? 16 : modes.offsetHeight + 20));
      const offset = Math.max(0, (reserve - (landscape ? 0 : 60)) / 2);
      viewer.camera.setViewOffset(stage.clientWidth, stage.clientHeight, 0, offset, stage.clientWidth, stage.clientHeight);
    } else {
      viewer.insetBottom = originalInset;
      viewer.camera.clearViewOffset();
    }
  };
  function reframe() {
    viewer.resize();
    if (!media.matches || viewer.mode === 'walk' || viewer.touring) return;
    viewer.tweens.list.length = 0;
    viewer.controls.enabled = true;
    viewer.setMode(viewer.mode, { animate: false });
  }
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(reframe, 150);
  });

  // A stable model is easier to inspect on a phone. Rotation remains opt-in.
  if (media.matches) {
    viewer.options.autoRotate = false;
    viewer.controls.autoRotate = false;
    document.querySelector('[data-opt="autoRotate"]').classList.remove('on');
    viewer.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    reframe();
  }
  tools.querySelectorAll('[data-opt]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.classList.contains('on')));
  });
  const contact = document.getElementById('mobile-contact');
  function syncContact() {
    const original = panel.querySelector('.cta a');
    if (original) contact.href = original.href;
    contact.textContent = `اسأل عن الوحدة ${ui.current.code} على واتساب`;
  }
  viewer.on('unit', syncContact);
  syncContact();
  ui._setSheet(false);
}
