const test = require('node:test');
const assert = require('node:assert/strict');
const { clean } = require('../clean.js');

const examples = [
  ['OpenAI form', 'https://openai.com/form/codex-for-oss/?fbclid=demo&utm_source=dm&utm_referrer=dm', 'https://openai.com/form/codex-for-oss/', 3],
  ['preserves timestamps', 'https://youtu.be/abc?t=20&gclid=1#intro', 'https://youtu.be/abc?t=20#intro', 1],
  ['preserves encoding and order', 'https://x.test/?a=a%20b&utm_medium=x&a=+&f&b=&p=%2F', 'https://x.test/?a=a%20b&a=+&f&b=&p=%2F', 1],
  ['does not strip ambiguous names', 'https://x.test/?ref=2&source=a&si=b&tag=c&lang=en', 'https://x.test/?ref=2&source=a&si=b&tag=c&lang=en', 0],
  ['leaves fragments alone', 'https://x.test/#?utm_source=x', 'https://x.test/#?utm_source=x', 0],
  ['encoded tracker keys', 'http://x.test?%75TM_Source=x&FBCLID=y&fbclid=z#abc', 'http://x.test#abc', 3],
  ['malformed escape in unrelated key', 'https://x.test/?%XX=1&mc_eid=3', 'https://x.test/?%XX=1', 1],
  ['nested URL', 'https://x.test/?next=https%3A%2F%2Fy.test%2F%3Futm_id%3Dx&ttclid=1','https://x.test/?next=https%3A%2F%2Fy.test%2F%3Futm_id%3Dx',1],
  ['non-ASCII path', ' https://x.test/नमस्ते?utm_id=1 ', 'https://x.test/नमस्ते', 1]
];
for (const [name, input, output, count] of examples) {
  test(name, () => {
    const result = clean(input);
    assert.equal(result.url, output);
    assert.equal(result.removed.length, count);
    assert.equal(result.status, count ? 'cleaned' : 'unchanged');
    assert.equal(clean(output).url, output);
  });
}
for (const input of ['javascript:alert(1)', 'file:///tmp/', 'https://', 'https:///abc', 'https://test.test/A B', 'https://a.test\nhttps://b.test', 'https://a.test:99999']) {
  test('rejects ' + JSON.stringify(input), () => assert.deepEqual(clean(input), {status:'invalid'}));
}
for (const item of ['X-Amz-Signature', 'x-goog-date', 'sIg','%74oken','access_token','code','Expires']) {
  test('skips ' + item, () => assert.deepEqual(clean('https://x.test/?utm_id=y&'+item+'=demo'), {status:'protected'}));
}
test('skips credentials', () => assert.deepEqual(clean('https://name:pass@x.test/?gclid=1'), {status:'protected'}));
test('handles Markdown-escaped separators in the query', () => {
  const result = clean(String.raw`https://openai.com/form/codex-for-oss/?fbclid=abc\&utm_source=dm\&utm_referrer=dm`);
  assert.equal(result.url, 'https://openai.com/form/codex-for-oss/');
  assert.equal(result.removed.length, 3);
});
test('rejects backslashes in the host', () => {
  assert.equal(clean(String.raw`https://server.test\&name=abc/?utm_id=1`).status, 'invalid');
});
