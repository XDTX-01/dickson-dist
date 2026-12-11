/* 纯浏览器预览补丁：仅在 https + *.dickson.ink 生效。
   客户端以 file:// 加载页面，hostname 为空，本脚本立即 return，不产生任何行为。 */
(function () {
  var host = location.hostname || '';
  if (location.protocol !== 'https:') return;
  if (!/(^|\.)dickson\.ink$/i.test(host)) return;
  if (window.__DX_WEB_PREVIEW__) return;
  window.__DX_WEB_PREVIEW__ = 1;

  var done = false;

  function inject() {
    if (done) return;
    try {
      var list = document.querySelectorAll('script[type="text/x-lic-app"]');
      if (!list.length) return;
      var parent = document.body || document.head || document.documentElement;
      if (!parent) return;
      var added = 0;
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (s.getAttribute('data-dx-loaded') === '1') continue;
        var n = document.createElement('script');
        n.src = s.getAttribute('data-src');
        n.async = false;
        parent.appendChild(n);
        s.setAttribute('data-dx-loaded', '1');
        added++;
      }
      if (added) {
        done = true;
        window.__DX_READY__ = true;
        try { if (window.DXBoot && window.DXBoot.release) window.DXBoot.release(); } catch (e) {}
      }
    } catch (e) {}
  }

  function start() {
    inject();
    var n = 0;
    var iv = setInterval(function () {
      inject();
      if (done || ++n > 60) clearInterval(iv);
    }, 250);
    setTimeout(inject, 3000);
    setTimeout(inject, 6000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
