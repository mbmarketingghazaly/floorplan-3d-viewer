/* One startup path: local assets, bounded waits and recoverable failure UI. */
(() => {
  const screen = document.getElementById('startup');
  const retry = document.getElementById('startup-retry');
  const message = document.getElementById('startup-message');
  let failed = false;
  let timer;
  const content = [...document.body.children].filter(element => !['startup'].includes(element.id) && !['SCRIPT', 'NOSCRIPT'].includes(element.tagName));
  content.forEach(element => { element.inert = true; });
  retry.addEventListener('click', () => window.location.reload());

  function fail(reason) {
    if (failed) return;
    failed = true;
    clearTimeout(timer);
    document.body.setAttribute('aria-busy', 'false');
    document.body.classList.remove('loading');
    document.body.classList.add('startup-failed');
    screen.hidden = false;
    document.getElementById('startup-title').textContent = 'تعذّر تشغيل المعاينة';
    message.setAttribute('role', 'alert');
    message.textContent = reason;
    content.forEach(element => { element.inert = true; });
    retry.hidden = false;
    document.getElementById('startup-contact').hidden = false;
    retry.focus();
    if (window.lotus) window.lotus.viewer.renderer.setAnimationLoop(null);
  }

  function loadScript(name) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = name;
      script.onload = resolve;
      script.onerror = () => reject(new Error('asset-load'));
      document.head.appendChild(script);
    });
  }

  window.addEventListener('lotus:unit-error', () => fail('تعذّر تجهيز مخطط الوحدة. أعد المحاولة، أو تواصل معنا للمساعدة.'));
  async function start() {
    timer = setTimeout(() => fail('التحميل استغرق وقتًا أطول من المتوقع. تأكد من الاتصال ثم أعد المحاولة.'), 30000);
    try {
      for (const href of ['css/style.css', 'css/startup.css', 'css/mobile.css', 'css/studio.css']) {
        if (!document.querySelector(`link[href="${href}"]`).sheet?.cssRules.length) throw new Error('stylesheet-load');
      }
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) {
        fail('المعاينة ثلاثية الأبعاد تحتاج WebGL 2. جرّب متصفحًا حديثًا أو فعّل تسريع الرسوميات من إعداداته.');
        return;
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      await import('./src/viewer.js');
      if (failed) return;
      const { initMobileUX } = await import('./mobile.js');
      initMobileUX(window.lotus);
      const { initStudio } = await import('./studio.js');
      initStudio(window.lotus);
      const canvas = window.lotus.viewer.renderer.domElement;
      canvas.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        fail('توقفت الرسوميات مؤقتًا. أعد المحاولة لإعادة تشغيل المعاينة.');
      });
      clearTimeout(timer);
      document.body.setAttribute('aria-busy', 'false');
      content.forEach(element => { element.inert = false; });
      screen.hidden = true;
    } catch (_) {
      fail('تعذّر تحميل ملفات المعاينة. تأكد من الاتصال ثم أعد المحاولة. لو المشكلة مستمرة، تواصل معنا.');
    }
  }
  start();
})();
