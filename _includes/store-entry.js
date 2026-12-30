// This page runs before remote scripts. A cached former www redirect can
// return here. Stop on the second visit and leave two real links in view.
(function (win) {
  'use strict';
  var loc = win.location;
  if (loc.origin !== 'https://msralab.com' || !/^\/(?:index\.html)?$/.test(loc.pathname)) return;
  // Legacy product pages linked to an inquiry form at this fragment.
  if (loc.hash === '#inquire') return;
  var now = Date.now(), key = 'msra-store-visit';
  try {
    var last = Number(win.sessionStorage.getItem(key));
    if (last && Math.abs(now - last) < 5000) return;
    win.sessionStorage.setItem(key, String(now));
  } catch (err) {
    // Storage may be disabled. Retain a loop guard in the URL only in that case.
    var query = new URLSearchParams(loc.search);
    if (query.has('msra_store_redirect')) return;
    query.set('msra_store_redirect', '1');
    loc.replace('https://www.msralab.com/?' + query.toString() + loc.hash);
    return;
  }
  loc.replace('https://www.msralab.com/' + loc.search + loc.hash);
})(window);
