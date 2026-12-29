#!/usr/bin/env node
/**
 * File and folder names must be English (rule in AGENTS.md). What is inside a file may be Vietnamese.
 *
 *   node scripts/check-names.mjs
 *
 * Copied from tntui (tooling/check-names.mjs): change it there, then copy it here. It splits a name into words and flags a word
 * that has diacritics or the shape of a Vietnamese syllable without them ("hoan", "thien", "nut"). English words with the same
 * shape are in ENGLISH. Names this repo may use go in `.names-allow`: one word or path per line, with the reason after #.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ONSET = 'ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnprstvx]';
const RIME =
  'a|ac|ach|ai|am|an|ang|anh|ao|ap|at|au|ay|e|ec|em|en|eng|eo|ep|et|i|ia|ich|iec|iem|ien|ieng|iep|iet|ieu|im|in|inh|ip|it|iu|' +
  'o|oa|oac|oach|oai|oam|oan|oang|oanh|oat|oay|oc|oe|oen|oeo|oet|oi|om|on|ong|op|ot|u|ua|uan|uat|uay|uc|ue|uech|uenh|ui|um|un|ung|' +
  'uo|uoc|uoi|uom|uon|uong|uop|uot|uou|up|ut|uu|uy|uya|uych|uyen|uyet|uynh|uyt|uyu|y|yem|yen|yet|yeu';
const SYLLABLE = new RegExp(`^(?:${ONSET})?(?:${RIME})$`);

/** English or technical words seen in file names that also have the shape of a Vietnamese syllable. */
const ENGLISH = new Set(
  (
    'an at am as in on it up us me my we he be do go no so to by or of off if is and the this that then than not new old out own ' +
    'add ai api app bar bat bin bit bot box can cap cat chart chat chip ci com cut date dim dip doc dom dot du en ext fit gap gate gen get git ' +
    'hit hot ios ip item kit lab lang lap latex let line link lint list live log long loop man map mat max men menu met min mix moon motion ' +
    'nap net next nginx note open opt pan panel path pen phone pi pick pie pin ping pip pom pong pop pot pro pub push put run san say set sin sip ' +
    'sit son song soon sort sum sun sync tab tan tap ten test text thin thing think tile time tin tip toc toe top tray tree trim trip try ' +
    'tui ui up van vat via vi vim vue king many pap pit pun ring rich rim rib inch each yen'
  ).split(/\s+/),
);

const strip = (name) => name.replace(/(\.[a-z0-9]+)+$/i, '');
const words = (segment) =>
  strip(segment)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((w) => w.length > 1);

/** The words in `path` that look Vietnamese. Empty means the name is fine. */
export function vietnameseWords(path, allow = new Set()) {
  return path
    .split('/')
    .flatMap(words)
    .filter((w) => !allow.has(w) && (/[^\x00-\x7f]/.test(w) || (SYLLABLE.test(w) && !ENGLISH.has(w))));
}

/** Reads `.names-allow`: allowed words, and paths to skip. */
export function parseAllow(text) {
  const lines = text
    .split('\n')
    .map((l) => l.replace(/#.*/, '').trim())
    .filter(Boolean);
  return { words: new Set(lines.filter((l) => !l.includes('/'))), folders: lines.filter((l) => l.includes('/')) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(process.argv[2] ?? '.');
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const file = join(root, '.names-allow');
  const allow = parseAllow(existsSync(file) ? readFileSync(file, 'utf8') : '');
  // New files not added yet count too, so this fails before the commit; deleted files do not.
  const paths = git('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter(Boolean);
  const bad = paths
    .filter((p) => !allow.folders.some((f) => p.startsWith(f)) && existsSync(join(root, p)))
    .map((p) => [p, vietnameseWords(p, allow.words)])
    .filter(([, found]) => found.length);
  if (bad.length) {
    console.error(`✗ ${bad.length} file có tên trông như tiếng Việt. Tên file và thư mục phải là tiếng Anh:\n`);
    for (const [p, found] of bad) console.error(`  ${p}   (${[...new Set(found)].join(', ')})`);
    console.error(
      '\nĐổi tên file. Nếu đó là từ tiếng Anh hay tên riêng thì thêm vào .names-allow, kèm lý do sau dấu #.',
    );
    process.exit(1);
  }
  console.log(`✓ tên file: ${paths.length} file, không có tên tiếng Việt`);
}
