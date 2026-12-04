
const https = require('https');
const fs = require('fs');
function get(url) { return new Promise(res => { require('https').get(url, { headers: { 'User-Agent': 'Mozilla/5.0', 'Cache-Control': 'no-cache' } }, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => res({ status: r.statusCode, body: d })); }); }); }
(async () => {
  const base = 'https://allkeyboardcx.github.io';
  const cb = '?v=' + Date.now();
  const page = await get(base + '/' + cb);
  const js = await get(base + '/js/views.js' + cb);
  const bookmark = await get(base + '/pages/binary.html' + cb);
  console.log(JSON.stringify({
    home: page.status,
    homeHasViewsTag: page.body.indexOf('js/views.js') >= 0,
    homeStillHasInQuery: page.body.indexOf('path=in.(') >= 0,
    binaryHasViewsTag: bookmark.body.indexOf('../js/views.js') >= 0,
    binaryStillHasInQuery: bookmark.body.indexOf('path=in.(') >= 0,
    viewsJsStatus: js.status,
    viewsJsBytes: js.body.length
  }));
  if (js.status === 200) {
    const store = {};
    const fakeWin = { sessionStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
    const realFetch = global.fetch;
    let calls = 0;
    global.fetch = async (u, o) => { calls++; return realFetch(u, o); };
    new Function('window', 'fetch', 'console', js.body)(fakeWin, global.fetch, console);
    const map = await fakeWin.Views.getMap();
    const paths = Object.keys(map);
    console.log(JSON.stringify({ liveRows: paths.length, liveSum: paths.reduce((s, p) => s + map[p], 0), fetches: calls, error: fakeWin.Views.lastError() }));
  }
})();
