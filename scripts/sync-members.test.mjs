import assert from 'node:assert/strict';
import test from 'node:test';

import {
  assertSafeToSync,
  isUnsafeSvg,
  logoExtension,
  normalizeUrl,
  selectMembers,
  slugify,
  sortMembers,
  summarize,
} from './sync-members.mjs';

const record = (name, membership, extra = {}) => ({
  ID: `id-${slugify(name)}`,
  Name: name,
  Website: 'example.com',
  Logo: 'https://logos.example/x.svg',
  Membership: membership ? { Name: membership } : undefined,
  ...extra,
});

test('selectMembers maps LFX tiers and reports the rest as skipped', () => {
  const { members, skipped } = selectMembers([
    record('Plat Co', 'Platinum Membership'),
    record('Silver Co', 'Silver Membership'),
    record('Assoc Org', 'Associate Membership'),
    record('Gold Co', 'Gold Membership'),
    record('No Level', null),
    record('Test account', 'Platinum Membership'),
  ]);
  assert.deepEqual(
    members.map((m) => [m.name, m.tier]),
    [
      ['Plat Co', 'platinum'],
      ['Silver Co', 'silver'],
      ['Assoc Org', 'associate'],
    ],
  );
  assert.deepEqual(skipped, [
    { name: 'Gold Co', reason: 'Gold Membership' },
    { name: 'No Level', reason: 'no membership' },
  ]);
});

test('selectMembers keeps LFX names and treats a blank logo as missing', () => {
  const { members } = selectMembers([
    record('650 Industries, Inc.', 'Platinum Membership', { Logo: '', Website: ' expo.dev ' }),
  ]);
  assert.equal(members[0].name, '650 Industries, Inc.');
  assert.equal(members[0].url, 'https://expo.dev');
  assert.equal(members[0].logoSource, null);
});

test('assertSafeToSync refuses an empty or collapsed list', () => {
  const prev = Array.from({ length: 10 }, (_, i) => ({ id: String(i) }));
  assert.throws(() => assertSafeToSync([], []), /no displayable members/);
  assert.throws(() => assertSafeToSync(prev.slice(0, 4), prev), /less than half/);
  assert.doesNotThrow(() => assertSafeToSync(prev.slice(0, 5), prev));
  assert.doesNotThrow(() => assertSafeToSync(prev.slice(0, 1), []));
});

test('sortMembers orders by tier, then name', () => {
  const sorted = sortMembers([
    { name: 'beta', tier: 'associate' },
    { name: 'Zed', tier: 'platinum' },
    { name: 'alpha', tier: 'silver' },
    { name: 'Acme', tier: 'platinum' },
  ]);
  assert.deepEqual(
    sorted.map((m) => m.name),
    ['Acme', 'Zed', 'alpha', 'beta'],
  );
});

test('normalizeUrl adds https and drops blanks', () => {
  assert.equal(normalizeUrl('vercel.com'), 'https://vercel.com');
  assert.equal(normalizeUrl('http://a.example'), 'http://a.example');
  assert.equal(normalizeUrl('  '), null);
  assert.equal(normalizeUrl(undefined), null);
});

test('logoExtension prefers content type, falls back to the URL', () => {
  assert.equal(logoExtension('https://x.example/logo?v=1', 'image/svg+xml; charset=utf-8'), '.svg');
  assert.equal(logoExtension('https://x.example/logo.JPEG', null), '.jpg');
  assert.throws(() => logoExtension('https://x.example/logo', 'text/html'), /unsupported/);
});

test('isUnsafeSvg flags scripting', () => {
  assert.equal(isUnsafeSvg('<svg><path d="M0 0"/></svg>'), false);
  assert.equal(isUnsafeSvg('<svg><script>alert(1)</script></svg>'), true);
  assert.equal(isUnsafeSvg('<svg onload="x()"></svg>'), true);
});

test('summarize describes adds, removals, moves, renames and link changes', () => {
  const prev = [
    { id: '1', name: 'A', tier: 'silver', url: 'https://a', logo: '/a.svg' },
    { id: '2', name: 'B', tier: 'silver', url: 'https://b', logo: '/b.svg' },
    { id: '3', name: 'C', tier: 'silver', url: 'https://c', logo: '/c.svg' },
    { id: '4', name: 'D', tier: 'silver', url: 'https://d', logo: '/d.svg' },
  ];
  const next = [
    { id: '1', name: 'A', tier: 'platinum', url: 'https://a', logo: '/a.svg' },
    { id: '2', name: 'B2', tier: 'silver', url: 'https://b', logo: '/b.svg' },
    { id: '3', name: 'C', tier: 'silver', url: 'https://c2', logo: '/c.svg' },
    { id: '5', name: 'E', tier: 'associate', url: null, logo: null },
  ];
  assert.deepEqual(summarize(prev, next), [
    '- **A** moved from silver to platinum',
    '- Renamed **B** to **B2**',
    '- **C** link changed: https://c → https://c2',
    '- Added **E** (associate)',
    '- Removed **D** (silver)',
  ]);
});
