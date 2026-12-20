// Shared by the browser and the dependency-free Node test suite.
const LinkSaaf = (() => {
  const tracking = new Set([
    'fbclid', 'gclid', 'dclid', 'gbraid', 'wbraid', 'msclkid', 'twclid',
    'ttclid', 'igshid', 'igsh', 'mc_cid', 'mc_eid', 'mkt_tok', 'srsltid',
    'li_fat_id', 'yclid', 'epik', 'gad_source', 'gad_campaignid'
  ]);
  const sensitive = new Set([
    'sig', 'signature', 'token', 'access_token', 'auth', 'code', 'key-pair-id',
    'policy', 'expires', 'jwt', 'id_token', 'api_key', 'x-signature'
  ]);

  function getKey(pair) {
    const raw = pair.split('=', 1)[0];
    try {
      return decodeURIComponent(raw.replace(/\+/g, ' ')).toLowerCase();
    } catch {
      return raw.toLowerCase();
    }
  }

  function clean(input) {
    const raw = input.trim();
    const queryIndex = raw.indexOf('?');
    const end = raw.indexOf('#') < 0 ? raw.length : raw.indexOf('#');
    // A copied Markdown destination can escape ampersands between query fields.
    const url = queryIndex >= 0 && queryIndex < end
      ? raw.slice(0, queryIndex) + raw.slice(queryIndex, end).replace(/\\&(?=[a-z0-9_.%-]+=)/gi, '&') + raw.slice(end)
      : raw;
    if (!/^https?:\/\/[^/?#]/i.test(url) || /[\s\\\x00-\x1f\x7f]/u.test(url)) {
      return { status: 'invalid' };
    }
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return { status: 'invalid' };
    }
    if (parsed.username || parsed.password) return { status: 'protected' };

    // Work on the original string so %20, +, duplicate keys and fragments survive.
    const hash = url.indexOf('#');
    const base = hash < 0 ? url : url.slice(0, hash);
    const fragment = url.slice(base.length);
    const mark = base.indexOf('?');
    if (mark < 0) return { status: 'unchanged', url, removed: [] };
    const pairs = base.slice(mark + 1).split('&');
    const keys = pairs.map(getKey);
    if (keys.some(k => sensitive.has(k) || /^x-(amz|goog)-/.test(k))) {
      return { status: 'protected' };
    }
    const removed = [];
    const keep = pairs.filter((_, i) => {
      const key = keys[i];
      if (!tracking.has(key) && !key.startsWith('utm_')) return true;
      removed.push(key.startsWith('utm_') && !/^utm_[a-z0-9_]{1,30}$/.test(key) ? 'utm_*' : key);
      return false;
    });
    if (!removed.length) return { status: 'unchanged', url, removed };
    const query = keep.length ? '?' + keep.join('&') : '';
    return { status: 'cleaned', url: base.slice(0, mark) + query + fragment, removed };
  }
  return { clean };
})();
if (typeof module !== 'undefined') module.exports = LinkSaaf;
