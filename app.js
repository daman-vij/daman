const words = {
  en: {
    first: 'Share the link,', second: 'skip the tracking.',
    intro: 'Remove common tracking tags. Paste one link per line.',
    label: 'Your links', try: 'Try an example', clean: 'Clean links', clear: 'Clear',
    local: 'Links stay on this device', offline: 'Works offline',
    what: 'What gets removed?',
    answer: 'LinkSaaf strips known tags such as utm_source, fbclid and gclid. It keeps other fields like video timestamps, search terms and page anchors. It does not open links or follow redirects.',
    caution: 'Check the result before sharing. Cleaning cannot guarantee privacy or safety. Avoid pasting private, login or payment links. Some signed URLs are detected and skipped.',
    empty: 'Paste a full link starting with https:// or http://. Use one link per line.',
    invalid: 'Use a full http:// or https:// link without spaces, one per line.',
    protected: 'Skipped a possible private or signed link. Check it manually.',
    unchanged: 'No matching tags', removed: 'Tags removed', result: 'Results', line: 'Line',
    copy: 'Copy', all: 'Copy all valid links', copied: 'Copied!', manual: 'Select the result and copy it manually.',
    large: 'Please paste fewer than 100,001 characters at once.',
    limit: 'Please clean up to 100 lines at a time.'
  },
  hi: {
    first: 'Link bhejo,', second: 'tracking hatao.',
    intro: 'Ek ya kai links se common tracking tags hatao. Har line par ek link paste karo.',
    label: 'Tumhare links', try: 'Example dekho', clean: 'Links saaf karo', clear: 'Hatao',
    local: 'Links isi device par rehte hain', offline: 'Offline bhi chalta hai',
    what: 'Kaun se tags hatenge?',
    answer: 'LinkSaaf utm_source, fbclid aur gclid jaise tags hatata hai. Video ka time, search ke shabd aur page anchors waise hi rehte hain. Yeh links ko kholta nahi hai.',
    caution: 'Share karne se pehle link check karo. Privacy ya safety ki guarantee nahi hai. Private, login ya payment links paste mat karo. Kuch signed links detect hone par skip hote hain.',
    empty: 'https:// ya http:// se shuru hone wala poora link paste karo. Har line par ek link daalo.',
    invalid: 'Bina space ke http:// ya https:// wala poora link daalo. Har line par ek link rakho.',
    protected: 'Private ya signed link ho sakta hai. Ise skip kiya hai, khud check karo.',
    unchanged: 'Koi matching tag nahi mila', removed: 'Hataye gaye tags', result: 'Nateeje', line: 'Line',
    copy: 'Copy', all: 'Valid links copy karo', copied: 'Copy ho gaya!', manual: 'Result ko select karke khud copy karo.',
    large: 'Ek baar mein 100,000 characters tak paste karo.',
    limit: 'Ek baar mein 100 lines tak saaf karo.'
  }
};
const byId = id => document.getElementById(id);
const links = byId('links');
const results = byId('results');
let t = words.en;
let timer;
function language(lang) {
  t = words[lang];
  document.documentElement.lang = lang === 'hi' ? 'hi-Latn' : 'en';
  for (const key of Object.keys(words)) byId(key).setAttribute('aria-pressed', key === lang);
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = t[el.dataset.t]);
  if (results.childElementCount) render();
}
function element(tag, cls, value) {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = value;
  return el;
}
function copyButton(label, value) {
  const button = element('button','copy',label);
  button.onclick = async () => {
    const message = byId('message');
    try {
      await navigator.clipboard.writeText(value);
      message.textContent = t.copied;
    } catch {
      message.textContent = t.manual;
    }
    clearTimeout(timer);
    timer = setTimeout(() => message.textContent = '', 3000);
  };
  return button;
}
function render() {
  results.replaceChildren();
  if (links.value.length > 100000) {
    results.append(element('p', 'note', t.large));
    return;
  }
  const lines = links.value.trimEnd().split('\n');
  if (!links.value.trim() || lines.length > 100) {
    results.append(element('p', 'note', lines.length > 100 ? t.limit : t.empty));
    return;
  }
  const header = element('div', 'row', '');
  header.append(element('h2','',t.result));
  results.append(header);
  const valid = [];
  lines.forEach((line, index) => {
    if (!line.trim()) return;
    const data = LinkSaaf.clean(line);
    const item = element('div','result','');
    results.append(item);
    if (!data.url) {
      item.append(element('p','note',t.line + ' ' + (index + 1) + ' · ' + t[data.status]));
      return;
    }
    valid.push(data.url);
    const row = element('div', 'row output', '');
    row.append(element('code', '', data.url), copyButton(t.copy, data.url));
    const label = data.removed.length ? t.removed + ' · ' + data.removed.length : t.unchanged;
    item.append(element('strong','muted', label), row);
    if (data.removed.length) item.append(element('div','tags',[...new Set(data.removed)].join(' · ')));
  });
  if (valid.length > 1) header.append(copyButton(t.all, valid.join('\n')));
}
byId('en').onclick = () => language('en');
byId('hi').onclick = () => language('hi');
byId('clean').onclick = render;
byId('clear').onclick = () => {
  links.value = '';
  results.replaceChildren();
  byId('message').textContent = '';
  links.focus();
};
byId('example').onclick = () => {
  links.value = 'https://openai.com/form/codex-for-oss/?fbclid=demo&utm_source=chat&utm_referrer=example';
  render();
};
links.oninput = () => {
  results.replaceChildren();
  byId('example').disabled = Boolean(links.value.trim());
};
byId('clear').addEventListener('click', () => byId('example').disabled = false);
links.onkeydown = event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    render();
  }
};
language('en');
