#!/usr/bin/env node
/**
 * Sync React Foundation member organizations from LFX.
 *
 * Uses the same public LFX endpoint as lfx-landscape-tools (the tool behind
 * the LF membership landscapes) and writes:
 *   - src/data/members.json        the member list rendered on /members
 *   - public/images/members/*      a local copy of every member logo
 *
 * LFX is the only source of truth: there are no site-side overrides. Wrong
 * names, links or logos are fixed in LFX and arrive with the next sync.
 *
 * Env:
 *   LFX_PROJECT_SLUG   LFX project slug (default "react-foundation")
 *   SYNC_SUMMARY_FILE  if set, a Markdown summary of changes is written here
 */
import sharp from 'sharp';
import { access, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOGO_URL_PREFIX = '/images/members/';

const SLUG = process.env.LFX_PROJECT_SLUG || 'react-foundation';
const ENDPOINT = `https://api-gw.platform.linuxfoundation.org/project-service/v1/public/projects/${encodeURIComponent(
  SLUG,
)}/members?orderBy=name&status=Active,At%20Risk&usePublicMembershipLogo=true`;

// LFX membership name -> tier shown on the site. Anything else is skipped and
// reported in the PR summary.
export const TIERS = {
  'Platinum Membership': 'platinum',
  'Silver Membership': 'silver',
  'Associate Membership': 'associate',
};
export const TIER_ORDER = ['platinum', 'silver', 'associate'];

// Same test-record rules as lfx-landscape-tools.
const isTestRecord = (record) =>
  record.Name === 'Test account' || record.ID === '0012M00002WQimKQAT';

export const slugify = (name) =>
  name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const normalizeUrl = (url) => {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

/**
 * Turn raw LFX records into displayable members (unsorted, no logos yet).
 * Returns the members plus the records that were skipped and why.
 */
export const selectMembers = (records) => {
  const members = [];
  const skipped = [];
  for (const record of records) {
    if (isTestRecord(record)) continue;
    const membership = record.Membership?.Name ?? 'no membership';
    const tier = TIERS[membership];
    if (!tier) {
      skipped.push({ name: record.Name, reason: membership });
      continue;
    }
    members.push({
      id: record.ID,
      name: record.Name,
      tier,
      url: normalizeUrl(record.Website),
      logoSource: record.Logo || null,
    });
  }
  return { members, skipped };
};

/** Never wipe the page because of a bad API response. */
export const assertSafeToSync = (members, previous) => {
  if (members.length === 0) {
    throw new Error('LFX returned no displayable members; refusing to sync');
  }
  if (previous.length > 0 && members.length < previous.length / 2) {
    throw new Error(
      `LFX returned ${members.length} members, less than half of the current ${previous.length}; refusing to sync`,
    );
  }
};

export const sortMembers = (members) =>
  [...members].sort(
    (a, b) =>
      TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier) ||
      a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }),
  );

export const logoExtension = (url, contentType) => {
  const fromType = {
    'image/svg+xml': '.svg',
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/webp': '.webp',
  }[contentType?.split(';')[0].trim()];
  if (fromType) return fromType;
  const ext = path.extname(new URL(url).pathname).toLowerCase();
  if (['.svg', '.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
    return ext === '.jpeg' ? '.jpg' : ext;
  }
  throw new Error(`unsupported logo type (${contentType ?? 'no content type'})`);
};

// Logos are served from react.foundation, so refuse SVGs that could run
// script if opened directly.
export const isUnsafeSvg = (svg) =>
  /<script|<foreignObject|\son\w+\s*=|javascript:/i.test(svg);

export const summarize = (previous, next, changedLogos = new Set()) => {
  const before = new Map(previous.map((m) => [m.id, m]));
  const after = new Map(next.map((m) => [m.id, m]));
  const lines = [];
  for (const m of next) {
    const old = before.get(m.id);
    if (!old) {
      lines.push(`- Added **${m.name}** (${m.tier})`);
      continue;
    }
    if (old.tier !== m.tier) lines.push(`- **${m.name}** moved from ${old.tier} to ${m.tier}`);
    if (old.name !== m.name) lines.push(`- Renamed **${old.name}** to **${m.name}**`);
    if (old.url !== m.url) lines.push(`- **${m.name}** link changed: ${old.url} → ${m.url}`);
    if (old.logo !== m.logo || changedLogos.has(m.logo)) lines.push(`- **${m.name}** logo changed`);
  }
  for (const m of previous) {
    if (!after.has(m.id)) lines.push(`- Removed **${m.name}** (${m.tier})`);
  }
  return lines;
};

const fetchWithTimeout = (url) => fetch(url, { signal: AbortSignal.timeout(30_000) });

const readJson = async (file, fallback) => {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
};

const fileExists = (file) =>
  access(file).then(
    () => true,
    () => false,
  );

const downloadLogo = async (member) => {
  const response = await fetchWithTimeout(member.logoSource);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const ext = logoExtension(member.logoSource, response.headers.get('content-type'));
  const body = Buffer.from(await response.arrayBuffer());
  if (body.length === 0) throw new Error('empty file');
  if (ext === '.svg' && isUnsafeSvg(body.toString('utf8'))) {
    throw new Error('SVG contains scripting');
  }
  // A CDN can serve an error page with status 200 or a truncated image.
  // Verify the format and decode the pixels before replacing a working logo.
  const image = sharp(body, { limitInputPixels: 25_000_000 });
  const { format } = await image.metadata();
  if (ext !== (format === 'jpeg' ? '.jpg' : `.${format}`)) {
    throw new Error(`image format ${format} does not match ${ext}`);
  }
  await image.resize(128, 128, { fit: 'inside' }).raw().toBuffer();
  return { file: `${slugify(member.name)}${ext}`, body };
};

const main = async () => {
  console.log(`Fetching members for LFX project "${SLUG}"`);
  const response = await fetchWithTimeout(ENDPOINT);
  if (!response.ok) throw new Error(`LFX API returned HTTP ${response.status}`);
  const records = await response.json();
  if (!Array.isArray(records)) throw new Error('LFX API did not return a list of members');

  const summary = await syncMembers(records, ROOT);
  console.log(summary);

  if (process.env.SYNC_SUMMARY_FILE) {
    await writeFile(
      process.env.SYNC_SUMMARY_FILE,
      `${summary}\n\nGenerated nightly by \`scripts/sync-members.mjs\` from LFX. Check /members on the Vercel preview before merging.\n`,
    );
  }
};

export const syncMembers = async (records, root) => {
  const dataFile = path.join(root, 'src/data/members.json');
  const logoDir = path.join(root, 'public/images/members');
  const previous = await readJson(dataFile, []);
  const previousById = new Map(previous.map((m) => [m.id, m]));
  const { members, skipped } = selectMembers(records);
  for (const s of skipped) console.log(`Skipping ${s.name} (${s.reason})`);
  assertSafeToSync(members, previous);

  // Download every logo before touching anything on disk. A member whose logo
  // can't be used keeps its previous local logo if there is one; otherwise it
  // renders as its name. Either way the PR summary flags it so it gets fixed
  // in LFX.
  const downloads = new Map();
  const keep = new Set();
  const warnings = [];
  for (const member of members) {
    member.logo = null;
    let problem = member.logoSource ? null : 'no logo in LFX';
    if (member.logoSource) {
      try {
        const { file, body } = await downloadLogo(member);
        if (downloads.has(file)) throw new Error(`logo file name ${file} is already used`);
        downloads.set(file, body);
        member.logo = `${LOGO_URL_PREFIX}${file}`;
      } catch (error) {
        problem = `logo could not be used: ${error.message}`;
      }
    }
    if (problem) {
      const old = previousById.get(member.id)?.logo;
      if (old && (await fileExists(path.join(root, 'public', old)))) {
        member.logo = old;
        keep.add(path.basename(old));
        warnings.push(`- **${member.name}**: ${problem}. Kept the previous logo.`);
      } else {
        warnings.push(`- **${member.name}**: ${problem}. Shown as text until fixed in LFX.`);
      }
    }
  }

  const output = sortMembers(members).map(({ id, name, tier, url, logo }) => ({
    id,
    name,
    tier,
    url,
    logo,
  }));

  const changedLogos = new Set();
  await mkdir(logoDir, { recursive: true });
  for (const [file, body] of downloads) {
    const target = path.join(logoDir, file);
    const existing = await readFile(target).catch(() => null);
    if (!existing?.equals(body)) {
      await writeFile(target, body);
      changedLogos.add(`${LOGO_URL_PREFIX}${file}`);
    }
  }
  // Remove logos that are no longer used.
  for (const entry of await readdir(logoDir, { withFileTypes: true })) {
    if (entry.isFile() && !downloads.has(entry.name) && !keep.has(entry.name)) {
      await rm(path.join(logoDir, entry.name));
    }
  }

  await mkdir(path.dirname(dataFile), { recursive: true });
  await writeFile(dataFile, `${JSON.stringify(output, null, 2)}\n`);

  const counts = TIER_ORDER.map(
    (tier) => `${tier}: ${output.filter((m) => m.tier === tier).length}`,
  ).join(', ');
  const changes = summarize(previous, output, changedLogos);
  const sections = [
    `Synced ${output.length} members from LFX (${counts}).`,
    '',
    changes.length ? changes.join('\n') : '- No membership or logo changes.',
  ];
  if (warnings.length) sections.push('', '### Needs attention in LFX', '', warnings.join('\n'));
  if (skipped.length) {
    sections.push(
      '',
      '### Skipped (membership level not shown on the site)',
      '',
      skipped.map((s) => `- ${s.name} (${s.reason})`).join('\n'),
    );
  }
  return sections.join('\n');
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`sync-members failed: ${error.message}`);
    process.exit(1);
  });
}
