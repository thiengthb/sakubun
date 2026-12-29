import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const SKIP_DIRS = new Set(['node_modules', 'generated', '.next']);

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.tsx$/.test(entry)) out.push(full);
  }
  return out;
}

const rel = (file: string) => relative(process.cwd(), file).split(sep).join('/');

const sources = (): { path: string; src: string }[] =>
  ['app', 'components']
    .flatMap((root) => walk(root))
    .map((file) => ({ path: rel(file), src: readFileSync(file, 'utf8') }))
    .filter(({ path }) => !path.endsWith('.test.tsx'));

function rawRenderRe(field: string): RegExp {
  return new RegExp(String.raw`(?<![=$])\{\s*(?:[A-Za-z_$][\w$]*\.)?${field}\s*\}`);
}

function playableRenderRe(field: string): RegExp {
  return new RegExp(String.raw`text=\{\s*(?:[A-Za-z_$][\w$]*\.)?${field}\s*\}`);
}

describe('invariant #9 — Japanese content renders through SpokenLine', () => {
  it('a direction-dependent sentence field is never rendered ONLY as bare text', () => {
    const FIELDS = ['sourceText', 'suggested', 'userAnswer'];
    const offenders: string[] = [];

    for (const { path, src } of sources()) {
      for (const field of FIELDS) {
        if (!rawRenderRe(field).test(src)) continue;
        if (playableRenderRe(field).test(src)) continue;
        offenders.push(`${path} — renders {${field}} as plain text with no SpokenLine of it`);
      }
    }

    expect(
      offenders,
      'These print a sentence field as bare text and never render it through <SpokenLine>, so when ' +
        'that field holds Japanese (VI_JA / CONVERSATION answers, JA_VI source) the learner gets no ' +
        'audio, no karaoke and no furigana. Branch on `direction` and give the Japanese side a ' +
        `SpokenLine (see components/features/history/history-row.tsx):\n${offenders.join('\n')}`,
    ).toEqual([]);
  });

  it('a SpokenLine for a field that HAS furigana data actually passes it', () => {
    const RUBY_BACKED = new Set(['sourceText', 'suggested']);
    const offenders: string[] = [];

    for (const { path, src } of sources()) {
      for (const [block] of src.matchAll(/<SpokenLine[\s\S]*?\/>/g)) {
        const field = block.match(/text=\{\s*(?:[A-Za-z_$][\w$]*\.)?(\w+)\s*\}/)?.[1];
        if (!field || !RUBY_BACKED.has(field)) continue;
        if (/\bruby=/.test(block)) continue;
        offenders.push(
          `${path} — <SpokenLine text={...${field}}> renders no furigana (no ruby= prop)`,
        );
      }
    }

    expect(
      offenders,
      'Invariant #9 requires furigana AND audio AND karaoke. These SpokenLines render a field that has ' +
        'a ruby column on Sentence but never receive it, so the learner gets no furigana. Pass ' +
        '`ruby={...sourceRuby}` / `ruby={...suggestedRuby}` — and make sure the query SELECTs the ' +
        `column (lib/feed.ts once did not):\n${offenders.join('\n')}`,
    ).toEqual([]);
  });

  it('an item expression is never rendered as bare text outside the declared exceptions', () => {
    const ALLOW = new Map([
      [
        'components/features/dashboard/weak-chips.tsx',
        'dense 30-day weak-spot chips; each links to the item page, which is playable',
      ],
      [
        'components/features/history/history-detail.tsx',
        'RatingChip — a dense per-item tag in the turn detail, same exception',
      ],
      [
        'components/features/resources/resource-add-form.tsx',
        'add/import surface — the bulk-import preview table and the field-entry inputs, not study content',
      ],
      ['components/features/resources/item-edit-dialog.tsx', 'editing surface'],
      [
        'components/common/share-to-library.tsx',
        'the list of what a group share will publish, inside its confirm dialog, not study content',
      ],
      [
        'app/resources/[id]/edit/page.tsx',
        'edit page header names the item being edited; the editing surface, not study content',
      ],
      [
        'components/features/review/session-summary.tsx',
        'the end-of-session list of cards to look at again; each row links to the item page, which is playable, like weak-chips',
      ],
      [
        'components/features/today/today-view.tsx',
        'the missed rows link to the item page, which is playable, like weak-chips; the card on the lead area is a picture of the session it opens',
      ],
      [
        'components/features/resources/row-actions.tsx',
        'delete-confirmation prose («X» sẽ bị xoá…) — a warning sentence, not study content',
      ],
    ]);
    const offenders: string[] = [];

    for (const { path, src } of sources()) {
      if (ALLOW.has(path)) continue;
      if (path.startsWith('components/features/landing/')) continue;
      if (!rawRenderRe('expression').test(src)) continue;
      if (playableRenderRe('expression').test(src)) continue;
      offenders.push(path);
    }

    expect(
      offenders,
      'An `expression` is always Japanese, so it must render through <SpokenLine> (play button + ' +
        'karaoke + furigana). If a site is a genuine exception, add it to ALLOW above WITH a reason ' +
        `and to the "playable rule" table in components/_INDEX.md:\n${offenders.join('\n')}`,
    ).toEqual([]);
  });

  it('a speak button is centred on the line of text beside it', () => {
    // thien, Ôn nhanh round 2 (2026-10-25), for every page: the button sits in a box one text line
    // tall (h-lh) and centres in it, so it lines up with the words at any size, furigana or not.
    const WRAP = /flex h-lh shrink-0 items-center/;
    const ALLOW = new Map([
      ['components/common/speak-button.tsx', 'the button itself'],
      [
        'components/features/groups/group-cards.tsx',
        'an icon toolbar in the card corner, beside the furigana button, not beside a line of text',
      ],
      [
        'components/features/settings/settings-practice-tab.tsx',
        'the voice preview at the end of a setting row, centred by the row',
      ],
    ]);
    const offenders: string[] = [];
    for (const { path, src } of sources()) {
      if (ALLOW.has(path)) continue;
      const lines = src.split('\n');
      lines.forEach((line, i) => {
        if (!line.includes('<SpeakButton')) return;
        if (!WRAP.test(lines[i - 1] ?? '')) offenders.push(`${path}:${i + 1}`);
      });
    }
    expect(
      offenders,
      'Wrap the button: <span className="flex h-lh shrink-0 items-center"><SpeakButton …/></span>, ' +
        `with the text's size on the row, or use <SpokenLine>:\n${offenders.join('\n')}`,
    ).toEqual([]);
  });
});
