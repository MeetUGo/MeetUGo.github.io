const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeEventUrl } = require('../app/event-links.js');

test('canonicalizes host, scheme, fragments, trailing slash, tracking fields, and query order', () => {
  const first = normalizeEventUrl('http://WWW.Example.com:80/shows/42/?utm_source=mail&z=2&a=1#tickets');
  const second = normalizeEventUrl('https://example.com/shows/42?a=1&z=2&utm_campaign=summer');

  assert.equal(first, 'https://example.com/shows/42?a=1&z=2');
  assert.equal(second, first);
});

test('keeps query parameters that may identify a distinct event', () => {
  assert.notEqual(
    normalizeEventUrl('https://tickets.example/event?id=1'),
    normalizeEventUrl('https://tickets.example/event?id=2'),
  );
});

test('retains non-default ports while normalizing scheme-default ports', () => {
  assert.equal(
    normalizeEventUrl('http://example.com:80/event'),
    normalizeEventUrl('https://example.com:443/event'),
  );
  assert.notEqual(
    normalizeEventUrl('https://example.com:80/event'),
    normalizeEventUrl('https://example.com/event'),
  );
  assert.notEqual(
    normalizeEventUrl('http://example.com:443/event'),
    normalizeEventUrl('https://example.com/event'),
  );
});

test('rejects non-web URLs and URLs containing credentials', () => {
  assert.equal(normalizeEventUrl('javascript:alert(1)'), null);
  assert.equal(normalizeEventUrl('ftp://example.com/event'), null);
  assert.equal(normalizeEventUrl('https://user:pass@example.com/event'), null);
  assert.equal(normalizeEventUrl('not a URL'), null);
});
