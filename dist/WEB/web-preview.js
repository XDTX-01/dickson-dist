/* 纯浏览器预览补丁：仅在 https + *.dickson.ink 生效。
   客户端以 file:// 加载页面，hostname 为空，本脚本立即 return。 */
(function () {
  var host = location.hostname || '';
  if (location.protocol !== 'https:') return;
  if (!/(^|\.)dickson\.ink$/i.test(host)) return;
  if (window.__DX_WEB_PREVIEW__) return;
  window.__DX_WEB_PREVIEW__ = 1;

  var LOG = window.__DX_PV_LOG__ = [];
  function log(m) { LOG.push(new Date().toISOString().slice(11, 19) + ' ' + m); }
  var done = false;

  function inject() {
    if (done) return;
    if (!document.body) { log('no body'); return; }
    var list = document.querySelectorAll('script[type="text/x-lic-app"]');
    if (!list.length) { log('no lic scripts'); return; }
    var added = 0;
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (s.getAttribute('data-dx-loaded') === '1') continue;
      try {
        var n = document.createElement('script');
        n.src = s.getAttribute('data-src');
        n.async = false;
        document.body.appendChild(n);
        s.setAttribute('data-dx-loaded', '1');
        added++;
        log('inject ' + n.src);
      } catch (e) {
        log('inject err ' + e.message);
      }
    }
    if (added) {
      done = true;
      window.__DX_READY__ = true;
      try { if (window.DXBoot && window.DXBoot.release) window.DXBoot.release(); } catch (e) {}
      log('ready set');
    }
  }

  var tick = 0;
  var iv = setInterval(function () {
    inject();
    if (done || ++tick > 100) clearInterval(iv);
  }, 200);
  log('watcher start');
})();
