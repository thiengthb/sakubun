'use client';

import { type ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getStreakAction } from '@/app/actions';
import { Item, ItemGroup } from '@/components/tntui/ui/item';
import { Skeleton } from '@/components/ui/skeleton';
import { kanjiHref } from '@/components/common/kanji-detail';
import type { QuickCard } from '@/lib/app/quick-review';
import { humanizeUntil } from '@/lib/core/format';
import { summarizeSession, type SessionAnswer } from '@/lib/domain/session-summary';

/** One answer of the session, with what the summary needs to show and link the card. */
export interface SessionResult extends SessionAnswer {
  kind: QuickCard['kind'];
  expression: string;
  meaningVi: string;
}

const KINDS: [QuickCard['kind'], string][] = [
  ['GRAMMAR', 'Ngữ pháp'],
  ['VOCAB', 'Từ vựng'],
  ['KANJI', 'Kanji'],
];

const itemHref = (r: SessionResult) =>
  r.kind === 'KANJI' ? kanjiHref(r.expression) : `/resources/${r.itemId}`;

/**
 * U2d (docs/plans/2026-11-13-u2-study-session.md): the end of a session, the moment it is
 * remembered by. Three figures (cards done, the share remembered, the streak), at most three cards
 * worth a second look, each a link to its page, and one thing to do next. All of it comes from
 * the session on the device, except the streak, read once the last answer is in: grades go to the
 * server behind the session (U2e), so the streak waits until `saved`.
 */
export function SessionSummary({
  results,
  nextDueAt,
  saved = true,
}: {
  results: SessionResult[];
  nextDueAt: Date | null;
  /** Every grade of the session is on the server. */
  saved?: boolean;
}) {
  const s = summarizeSession(results);
  // undefined while loading, null if it could not be read: the tile then steps aside.
  const [streak, setStreak] = useState<number | null | undefined>(undefined);
  useEffect(() => {
    if (!saved) return;
    let alive = true;
    getStreakAction()
      .then((r) => alive && setStreak(r.ok ? r.data.current : null))
      .catch(() => alive && setStreak(null));
    return () => {
      alive = false;
    };
  }, [saved]);

  // Remembered per kind, for a session that mixed them: "Ngữ pháp 2/3 nhớ".
  const byKind = KINDS.flatMap(([kind, label]) => {
    const of = results.filter((r) => r.kind === kind && !r.intro);
    if (of.length === 0) return [];
    const kept = summarizeSession(of).remembered;
    return [[label, `${kept}/${of.length} nhớ`]];
  });
  // One kind only: named in the sentence ("Nhớ 1 trên 1 thẻ kanji") rather than on a line of its own.
  const onlyKind = byKind.length === 1 ? ` ${byKind[0][0].toLowerCase()}` : '';
  const tiles: [string, ReactNode][] = [
    // Both read the tested cards only, like the sentence above: an intro was read, not tested.
    ...(s.rate === null
      ? []
      : ([
          ['Đã ôn', `${s.tested} thẻ`],
          ['Nhớ', `${s.rate}%`],
        ] as [string, string][])),
    ...(streak === null
      ? []
      : ([
          ['Chuỗi', streak === undefined ? <Skeleton className="h-7 w-16" /> : `${streak} ngày`],
        ] as [string, ReactNode][])),
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-1">
        <h2 className="text-heading">Xong buổi ôn</h2>
        <p className="text-muted-foreground tabular-nums">
          {s.tested > 0 && `Nhớ ${s.remembered} trên ${s.tested} thẻ${onlyKind}. `}
          {s.met > 0 && `Đã làm quen ${s.met} mục mới. `}
          {nextDueAt && `Thẻ tiếp theo đến hạn ${humanizeUntil(nextDueAt)}.`}
        </p>
      </div>
      {byKind.length > 1 && (
        <p className="-mt-3 flex flex-wrap gap-x-4 text-sm text-muted-foreground tabular-nums">
          {byKind.map(([label, value]) => (
            <span key={label}>
              {label} {value}
            </span>
          ))}
        </p>
      )}
      <dl className="grid auto-cols-fr grid-flow-col divide-x rounded-lg border bg-card">
        {tiles.map(([label, value]) => (
          <div key={label} className="space-y-1 p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="flex h-7 items-center text-title tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {s.toReview.length > 0 && (
        <section className="space-y-2" aria-labelledby="to-review">
          <h3 id="to-review" className="font-semibold">
            Xem lại thẻ chưa nhớ
          </h3>
          <ItemGroup variant="bordered">
            {s.toReview.map((r) => (
              <Item key={r.itemId} className="min-h-12 px-4" render={<Link href={itemHref(r)} />}>
                <span lang="ja" className="text-lg">
                  {r.expression}
                </span>
                <span className="min-w-0 flex-1 truncate text-muted-foreground">{r.meaningVi}</span>
                <ChevronRight aria-hidden className="text-muted-foreground" />
              </Item>
            ))}
          </ItemGroup>
        </section>
      )}
      <div className="space-y-1 rounded-lg bg-muted p-4">
        <p className="font-semibold">Còn sức? Dịch một câu với Claude</p>
        <p className="text-muted-foreground">
          Mở Claude, gõ “học”. Claude lấy đúng một mẫu đến hạn để bạn dịch.
        </p>
      </div>
    </div>
  );
}
