/* 仅在 https 且域名为 *.dickson.ink 的纯浏览器环境启用：跳过 Electron 授权桥，直接载入前端。
   客户端用 file:// 加载，hostname 为空，本脚本立即 return，不产生任何行为。 */
(function () {
  try {
    if (location.protocol !== 'https:') return;
    if (!/(^|\.)dickson\.ink$/i.test(location.hostname)) return;
    if (window.__DX_WEB_PREVIEW__) return;
    window.__DX_WEB_PREVIEW__ = 1;

    var tries = 0;

    function activate() {
      tries++;
      var list = document.querySelectorAll('script[type="text/x-lic-app"]');
      if (!list.length) return false;
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (s.getAttribute('data-dx-loaded')) continue;
        var n = document.createElement('script');
        n.src = s.getAttribute('data-src');
        n.defer = true;
        n.setAttribute('data-dx-loaded', '1');
        document.body.appendChild(n);
        s.setAttribute('data-dx-loaded', '1');
      }
      window.__DX_READY__ = true;
      try { if (window.DXBoot && window.DXBoot.release) window.DXBoot.release(); } catch (e) {}
      return true;
    }

    if (!activate()) {
      var t = setInterval(function () {
        if (activate() || tries > 40) clearInterval(t);
      }, 300);
    }
    setTimeout(function () {
      if (!window.__DX_READY__) activate();
    }, 5000);
  } catch (e) {}
})();
