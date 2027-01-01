import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const manifestPath = new URL('../.next/prerender-manifest.json', import.meta.url);
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

test('routes with a personalized header are server-rendered', () => {
  const publicRoutes = ['/', '/about', '/communities', '/events', '/libraries', '/updates'];

  for (const route of publicRoutes) {
    assert.equal(
      manifest.routes[route],
      undefined,
      `${route} should resolve the header session at request time`,
    );
  }
});

test('authenticated routes remain dynamic', () => {
  const authenticatedRoutes = ['/admin', '/profile'];

  for (const route of authenticatedRoutes) {
    assert.equal(manifest.routes[route], undefined, `${route} should not be prerendered`);
  }
});

test('disabled store routes remain dynamic', () => {
  assert.equal(
    manifest.routes['/store/collections'],
    undefined,
    '/store/collections should not be prerendered',
  );
});

test('About ships the spacing variables used by the shared Section layout', async () => {
  // A cached build can emit new utilities against an older copy of globals.css.
  // Check the stylesheets the route loads, not just the source or the class names.
  await import('../.next/server/app/about/page_client-reference-manifest.js');
  const { entryCSSFiles } = globalThis.__RSC_MANIFEST['/about/page'];
  const paths = new Set(Object.values(entryCSSFiles).flat().map((file) => file.path));
  const sheets = await Promise.all(
    [...paths].map((path) => readFile(new URL(`../.next/${path}`, import.meta.url), 'utf8')),
  );

  const css = sheets.join('\n');
  for (const spacing of ['intro', 'section', 'attached']) {
    assert.ok(
      css.includes(`--foundation-space-${spacing}:`),
      `Missing --foundation-space-${spacing} in the About CSS. Rebuild without the build cache.`,
    );
  }
});
