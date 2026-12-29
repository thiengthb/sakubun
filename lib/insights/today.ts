import type { UserDb } from '@/lib/db/user-db';
import { getQueue } from '@/lib/app/queue';
import { countReady } from '@/lib/domain/queue';
import { studyStreak } from '@/lib/insights/streak';
import { needsWork, scoreEnrichment } from '@/lib/library/enrichment-quality';
import { GRAMMAR_KIND, ITEM_KINDS } from '@/lib/library/item-kinds';
import { getSettings } from '@/lib/library/practice';
import type { Streak } from '@/lib/srs/streak';
import { studyDayStart } from '@/lib/srs/select';
import {
  mostMissed,
  secondsPerCard,
  studyWeek,
  todayHero,
  type MissedItem,
  type TodayHero,
  type WeekDay,
} from '@/lib/insights/today-model';

// The one read behind the Hôm nay page (plan 2026-11-14-u3-today, U3a; UI v2 B1). Read-only: the
// kanji Ôn nhanh would bring in are counted, not created. The numbers come from today-model.ts.

const DAY_MS = 86_400_000;
const RECENT_DAYS = 30;

export interface Today {
  hero: TodayHero;
  /** The card Ôn nhanh opens on, shown face up on the lead area; null when none is ready. */
  first: { expression: string; kind: string; reading: string | null } | null;
  /** Cards reviewed today that are not waiting again, so a missed card due once more is not counted twice. */
  settledToday: number;
  streak: Streak;
  week: WeekDay[];
  /** Grammar already studied whose card still needs work in any part (the "thẻ còn thiếu" row). */
  missingExamples: number;
  missed: MissedItem[];
}

export async function getToday(db: UserDb, now: Date = new Date()): Promise<Today> {
  const settings = await getSettings(db);
  const since = new Date(now.getTime() - RECENT_DAYS * DAY_MS);
  const [queue, items, logs, grammar, streak] = await Promise.all([
    getQueue(db, now, undefined, { kanji: true, introduce: false }),
    db.item.count({ where: { kind: { in: [...ITEM_KINDS] } } }),
    db.reviewLog.findMany({
      where: { reviewedAt: { gte: since } },
      select: {
        reviewedAt: true,
        rating: true,
        itemId: true,
        item: { select: { expression: true, kind: true } },
      },
    }),
    db.item.findMany({
      where: { kind: GRAMMAR_KIND, srs: { reps: { gt: 0 } } },
      select: { enrichment: true },
    }),
    studyStreak(db, settings.dayCutoffHour, now),
  ]);

  const reviewedAt = logs.map((l) => l.reviewedAt);
  const dayStart = studyDayStart(now, settings.dayCutoffHour).getTime();
  const ready = countReady(queue.cards);
  const first = queue.cards[0];
  // Cards, not reviews: a card missed and seen again today counts once ("đã ôn N thẻ").
  const reviewedToday = new Set(
    logs
      .filter((l) => l.reviewedAt.getTime() >= dayStart)
      .map((l, i) => l.itemId ?? `deleted-${i}`),
  );
  const waiting = new Set(queue.cards.map((c) => c.id));
  return {
    hero: todayHero({
      libraryEmpty: items === 0,
      // New kanji are brought in when Ôn nhanh opens, up to what today still allows.
      ready: { ...ready, newKanji: Math.max(ready.newKanji, queue.left.newKanji) },
      // With no grammar or words, every started card is a kanji Ôn nhanh brought in.
      kanjiWaiting: ready.due + ready.newKanji,
      reviewedToday: reviewedToday.size,
      secPerCard: secondsPerCard(reviewedAt),
      nextDueAt: queue.nextDueAt,
    }),
    first: first
      ? { expression: first.expression, kind: first.kind, reading: first.reading }
      : null,
    settledToday: [...reviewedToday].filter((id) => !waiting.has(id)).length,
    streak,
    week: studyWeek(reviewedAt, now, settings.dayCutoffHour),
    missingExamples: grammar.filter((g) =>
      needsWork(scoreEnrichment(g.enrichment, GRAMMAR_KIND).tier),
    ).length,
    missed: mostMissed(
      logs.map((l) => ({
        itemId: l.itemId,
        rating: l.rating,
        expression: l.item?.expression ?? null,
        kind: l.item?.kind ?? null,
      })),
    ),
  };
}
