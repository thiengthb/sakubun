import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight, Check, ChevronRight, CircleCheck, FilePen } from 'lucide-react';
import { ActionLink } from '@/components/common/action-link';
import { cn } from '@/components/tntui/lib/cn';
import { Badge } from '@/components/tntui/ui/badge';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/tntui/ui/item';
import { Progress } from '@/components/tntui/ui/progress';
import { Truncate } from '@/components/tntui/ui/truncate';
import { LeadPanel } from '@/components/common/lead-panel';
import { APP_TIME_ZONE, formatDateVN } from '@/lib/core/format';
import type { Today } from '@/lib/insights/today';
import type { TodayHero as Hero, WeekDay } from '@/lib/insights/today-model';

// The Hôm nay page on tntui (thien's blind pick, 2026-12-29, first on all five screens): the lead area
// shows the card the session opens on, face up over the edge of its deck, beside the count and the one
// orange button; under it the next things to do, what needs fixing, and the week.

type Ready = Extract<Hero, { kind: 'ready' }>;

const WEEKDAY = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const time = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: APP_TIME_ZONE,
});
const dayMonth = new Intl.DateTimeFormat('vi-VN', {
  day: 'numeric',
  month: 'numeric',
  timeZone: APP_TIME_ZONE,
});

function nextDueText(at: Date | null, now: Date): string {
  if (!at) return 'Chưa có thẻ nào hẹn ngày ôn.';
  const sameDay = formatDateVN(at) === formatDateVN(now);
  return `Thẻ tiếp theo đến hạn ${sameDay ? `lúc ${time.format(at)}` : `ngày ${dayMonth.format(at)}`}.`;
}

/** What the cards are, so "46 thẻ" is not a wall: "18 ôn lại · 3 mẫu mới · 5 từ mới". */
function parts(hero: Ready): string[] {
  return [
    hero.due > 0 && `${hero.due} ôn lại`,
    hero.newGrammar > 0 && `${hero.newGrammar} mẫu mới`,
    hero.newVocab > 0 && `${hero.newVocab} từ mới`,
    hero.newKanji > 0 && `${hero.newKanji} kanji mới`,
  ].filter((p): p is string => Boolean(p));
}

function StartLink({ hero, className }: { hero: Ready; className?: string }) {
  return (
    <ActionLink href="/review" size="lg" className={className}>
      {hero.resume ? 'Học tiếp' : 'Bắt đầu ôn'}
      <ArrowRight data-icon="inline-end" aria-hidden />
    </ActionLink>
  );
}

function Count({ hero }: { hero: Ready }) {
  return (
    <p className="flex items-baseline gap-2">
      <span className="text-display tabular-nums">{hero.total}</span>
      <span className="text-heading text-muted-foreground">
        {hero.resume ? 'thẻ còn lại' : 'thẻ hôm nay'}
      </span>
    </p>
  );
}

/** How far today's session has come, once a card of it is done. */
function Progressed({ done, left }: { done: number; left: number }) {
  if (done === 0) return null;
  return (
    <div className="space-y-2">
      <Progress value={(done / (done + left)) * 100} aria-label="Đã ôn hôm nay" />
      <p className="text-sm text-muted-foreground tabular-nums">
        Đã ôn {done} trên {done + left} thẻ
      </p>
    </div>
  );
}

/** The face of the card the session opens on, over the edges of the ones behind it. */
function DeckPeek({ first, total }: { first: NonNullable<Today['first']>; total: number }) {
  const behind = Math.min(2, total - 1);
  const long = first.expression.length;
  return (
    <div className="relative pb-3" aria-hidden>
      {behind > 1 && (
        <span className="absolute inset-x-6 bottom-0 h-10 rounded-xl border bg-card dark:bg-background opacity-60" />
      )}
      {behind > 0 && (
        <span className="absolute inset-x-3 bottom-1.5 h-10 rounded-xl border bg-card dark:bg-background" />
      )}
      <div
        lang="ja"
        className={cn(
          'relative grid h-36 place-items-center overflow-hidden rounded-xl border bg-card dark:bg-background px-4 text-center wrap-anywhere md:h-48',
          long <= 4 ? 'text-jp-hero' : long <= 12 ? 'text-jp-title' : 'text-jp-body',
        )}
      >
        {first.expression}
      </div>
    </div>
  );
}

function RestLead({ hero, now }: { hero: Exclude<Hero, { kind: 'empty' } | Ready>; now: Date }) {
  const studied = hero.reviewedToday > 0;
  return (
    <LeadPanel tone="neutral" aria-label="Hôm nay" className="space-y-2">
      {studied && (
        <Badge variant="success">
          <CircleCheck data-icon="inline-start" aria-hidden />
          Xong hết hôm nay
        </Badge>
      )}
      <h2 className="text-title">
        {studied
          ? `Hôm nay bạn đã ôn ${hero.reviewedToday} thẻ, nghỉ thôi.`
          : 'Không có thẻ nào đến hạn.'}
      </h2>
      <p className="text-sm text-muted-foreground">{nextDueText(hero.nextDueAt, now)}</p>
    </LeadPanel>
  );
}

function ReadyLead({ hero, today }: { hero: Ready; today: Today }) {
  const { first } = today;
  return (
    <LeadPanel
      tone="neutral"
      aria-label="Hôm nay"
      // On a phone the card sits between the count and the button; from md it takes the right side.
      className={cn(
        'grid items-center gap-5 md:gap-8',
        first && 'md:grid-cols-[minmax(0,1fr)_20rem]',
      )}
    >
      <div className="space-y-4 max-md:contents">
        <div className="space-y-1 max-md:order-1">
          <Count hero={hero} />
          <p className="text-sm text-muted-foreground">
            {[...parts(hero), `khoảng ${hero.minutes} phút`].join(' · ')}
          </p>
        </div>
        <div className="space-y-4 max-md:order-3">
          <Progressed done={today.settledToday} left={hero.total} />
          <StartLink hero={hero} className="max-md:w-full" />
        </div>
      </div>
      {first && (
        <div className="max-md:order-2">
          <DeckPeek first={first} total={hero.total} />
        </div>
      )}
    </LeadPanel>
  );
}

/* ── The parts around it ───────────────────────────────────────────────────────────────────────── */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="min-w-0 space-y-2">
      <h2 className="text-heading">{title}</h2>
      {children}
    </section>
  );
}

export interface StepLink {
  href: string;
  title: string;
  hint: string;
  mark: string;
}

/** The row's way in. The icon takes its size from the item, like every icon in one. */
function RowArrow() {
  return (
    <ItemMedia
      variant="icon"
      aria-hidden
      className="translate-y-0! self-center! text-muted-foreground"
    >
      <ChevronRight />
    </ItemMedia>
  );
}

const TILE = 'size-8 rounded-lg bg-muted text-sm text-muted-foreground';

function NextSteps({ steps }: { steps: StepLink[] }) {
  return (
    <Section title="Việc tiếp theo">
      <ItemGroup variant="bordered">
        {steps.map((s) => (
          <Item key={s.title} render={<Link href={s.href} />}>
            <ItemMedia lang="ja" aria-hidden className={cn(TILE, 'self-center! translate-y-0!')}>
              {s.mark}
            </ItemMedia>
            <ItemContent className="gap-0">
              <ItemTitle>{s.title}</ItemTitle>
              <ItemDescription className="line-clamp-1 text-xs">{s.hint}</ItemDescription>
            </ItemContent>
            <RowArrow />
          </Item>
        ))}
      </ItemGroup>
    </Section>
  );
}

function NeedsWork({ today }: { today: Pick<Today, 'missingExamples' | 'missed'> }) {
  if (today.missingExamples === 0 && today.missed.length === 0) return null;
  return (
    <Section title="Cần xử lý">
      <ItemGroup variant="bordered">
        {today.missed.map((m) => (
          <Item key={m.itemId} render={<Link href={`/resources/${m.itemId}`} />}>
            <ItemContent>
              <Truncate className="text-body font-medium">
                <span lang="ja">{m.expression}</span>
              </Truncate>
            </ItemContent>
            <ItemActions>
              <Badge variant="warning" className="tabular-nums">
                Sai {m.misses} lần
              </Badge>
            </ItemActions>
            <RowArrow />
          </Item>
        ))}
        {today.missingExamples > 0 && (
          <Item render={<Link href="/resources?card=needs-work" />}>
            <ItemMedia variant="icon" className={cn(TILE, 'self-center! translate-y-0!')}>
              <FilePen aria-hidden />
            </ItemMedia>
            <ItemContent className="gap-0">
              <ItemTitle>{today.missingExamples} mẫu có thẻ còn thiếu</ItemTitle>
              <ItemDescription className="line-clamp-1 text-xs">
                Nhờ Claude thêm ví dụ, cách dùng
              </ItemDescription>
            </ItemContent>
            <RowArrow />
          </Item>
        )}
      </ItemGroup>
    </Section>
  );
}

/** Seven days, the studied ones ticked in the blue of progress; the brand colour stays on the button. */
function Week({ week, streak }: { week: WeekDay[]; streak: Today['streak'] }) {
  return (
    <Section title="Tuần này">
      <div className="space-y-2.5 rounded-lg border bg-card p-4">
        <ol className="grid grid-cols-7 gap-1" aria-label="Các ngày đã học trong tuần">
          {week.map((d, i) => (
            <li key={d.day} className="flex flex-col items-center gap-1">
              <span
                aria-hidden
                className={cn(
                  'grid size-8 place-items-center rounded-lg border border-transparent',
                  d.studied && 'bg-selected-wash text-selected',
                  !d.studied && !d.future && !d.today && 'bg-foreground/5',
                  !d.studied && d.future && 'border-border',
                  !d.studied && d.today && 'border-selected',
                )}
              >
                {d.studied && <Check className="size-4" />}
              </span>
              <span
                className={cn(
                  'text-xs text-muted-foreground',
                  d.today && 'font-medium text-foreground',
                )}
              >
                {WEEKDAY[i]}
                <span className="sr-only">
                  {d.studied ? ': đã học' : d.future ? ': chưa tới' : ': chưa học'}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <p className="text-xs text-muted-foreground">
          Chuỗi {streak.current} ngày, kỷ lục {streak.longest}
        </p>
      </div>
    </Section>
  );
}

/* ── The page ──────────────────────────────────────────────────────────────────────────────────── */

export function TodayView({ today, steps, now }: { today: Today; steps: StepLink[]; now: Date }) {
  const { hero } = today;
  return (
    <div className="space-y-6">
      {hero.kind === 'ready' && <ReadyLead hero={hero} today={today} />}
      {hero.kind === 'done' && <RestLead hero={hero} now={now} />}
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <NextSteps steps={steps} />
        <div className="flex min-w-0 flex-col gap-6">
          <NeedsWork today={today} />
          <Week week={today.week} streak={today.streak} />
        </div>
      </div>
    </div>
  );
}
