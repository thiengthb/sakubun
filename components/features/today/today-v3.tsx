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
import { APP_TIME_ZONE, formatDateVN } from '@/lib/core/format';
import type { Today } from '@/lib/insights/today';
import type { TodayHero as Hero, WeekDay } from '@/lib/insights/today-model';

export type Layout = 'a' | 'b' | 'c';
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

/* ── The lead area ─────────────────────────────────────────────────────────────────────────────── */

const LEAD = 'rounded-xl bg-muted p-5 md:p-6';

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

function DoneToday({ hero }: { hero: Ready }) {
  if (!hero.resume) return null;
  const all = hero.reviewedToday + hero.total;
  return (
    <div className="space-y-2">
      <Progress value={(hero.reviewedToday / all) * 100} aria-label="Đã ôn hôm nay" />
      <p className="text-sm text-muted-foreground tabular-nums">
        Đã ôn {hero.reviewedToday} trên {all} thẻ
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
    <section aria-label="Hôm nay" className={cn(LEAD, 'space-y-2')}>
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
    </section>
  );
}

function Lead({ today, now, layout }: { today: Today; now: Date; layout: Layout }) {
  const { hero } = today;
  if (hero.kind === 'empty') return null;
  if (hero.kind === 'done') return <RestLead hero={hero} now={now} />;
  const made = parts(hero);
  const minutes = `khoảng ${hero.minutes} phút`;

  if (layout === 'c' && today.first) {
    return (
      <section
        aria-label="Hôm nay"
        className={cn(LEAD, 'grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_20rem] md:gap-8')}
      >
        <div className="space-y-4 max-md:contents">
          <div className="space-y-1 max-md:order-1">
            <Count hero={hero} />
            <p className="text-sm text-muted-foreground">{[...made, minutes].join(' · ')}</p>
          </div>
          <div className="space-y-4 max-md:order-3">
            <DoneToday hero={hero} />
            <StartLink hero={hero} className="max-md:w-full" />
          </div>
        </div>
        <div className="max-md:order-2">
          <DeckPeek first={today.first} total={hero.total} />
        </div>
      </section>
    );
  }

  if (layout === 'b') {
    return (
      <section aria-label="Hôm nay" className={cn(LEAD, 'space-y-5')}>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <Count hero={hero} />
            <span className="text-sm text-muted-foreground">{minutes}</span>
          </div>
          <ul className="flex flex-wrap gap-1.5" aria-label="Gồm">
            {made.map((p) => (
              <li key={p}>
                <Badge variant="outline" className="bg-card tabular-nums">
                  {p}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
        <DoneToday hero={hero} />
        <StartLink hero={hero} className="w-full" />
        <div className="border-t pt-4">
          <Week week={today.week} streak={today.streak} />
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Hôm nay" className={cn(LEAD, 'space-y-4')}>
      <div className="space-y-1">
        <Count hero={hero} />
        <p className="text-sm text-muted-foreground">{[...made, minutes].join(' · ')}</p>
      </div>
      <DoneToday hero={hero} />
      <StartLink hero={hero} className="max-md:w-full" />
    </section>
  );
}

/* ── The parts around it ───────────────────────────────────────────────────────────────────────── */

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="min-w-0 space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-heading">{title}</h2>
        {action}
      </div>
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

export function NextSteps({ steps }: { steps: StepLink[] }) {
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

export function NeedsWork({ today }: { today: Pick<Today, 'missingExamples' | 'missed'> }) {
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
    <div className="space-y-2.5">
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
              {d.studied && <Check className="size-4" strokeWidth={2.5} />}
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
  );
}

const FRAME = 'rounded-lg border bg-card p-4';

function WeekSection({ today }: { today: Today }) {
  return (
    <Section title="Tuần này">
      <div className={FRAME}>
        <Week week={today.week} streak={today.streak} />
      </div>
    </Section>
  );
}

function Forecast({ forecast }: { forecast: Today['forecast'] }) {
  const max = Math.max(1, ...forecast.map((d) => d.count));
  const total = forecast.reduce((s, d) => s + d.count, 0);
  const short = (day: string) => `${Number(day.slice(8))}/${Number(day.slice(5, 7))}`;
  return (
    <Section
      title="14 ngày tới"
      action={
        <Link
          href="/analytics"
          className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Xem phân tích
        </Link>
      }
    >
      <div className={FRAME}>
        {total === 0 ? (
          <p className="text-sm text-muted-foreground">Chưa có thẻ nào hẹn trong 14 ngày tới.</p>
        ) : (
          <div role="img" aria-label={`${total} thẻ đến hạn trong 14 ngày tới`}>
            <div className="flex h-14 items-end gap-1">
              {forecast.map((d) => (
                <span
                  key={d.day}
                  className={cn(
                    'flex-1 rounded-xs',
                    d.count ? 'bg-foreground/20' : 'bg-foreground/5',
                  )}
                  style={{ height: `${Math.max(6, (d.count / max) * 100)}%` }}
                />
              ))}
            </div>
            <div className="mt-1.5 flex justify-between text-xs text-muted-foreground tabular-nums">
              <span>{short(forecast[0].day)}</span>
              <span>Nhiều nhất {max} thẻ</span>
              <span>{short(forecast.at(-1)!.day)}</span>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

/* ── The page ──────────────────────────────────────────────────────────────────────────────────── */

export function TodayV3({
  today,
  steps,
  now,
  layout,
}: {
  today: Today;
  steps: StepLink[];
  now: Date;
  layout: Layout;
}) {
  const lead = <Lead today={today} now={now} layout={layout} />;
  const ready = today.hero.kind === 'ready';

  if (layout === 'b') {
    return (
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-x-6">
        <div className="flex min-w-0 flex-col gap-6">
          {lead}
          {!ready && <WeekSection today={today} />}
          <div className="max-lg:hidden">
            <Forecast forecast={today.forecast} />
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <NextSteps steps={steps} />
          <NeedsWork today={today} />
        </div>
      </div>
    );
  }

  if (layout === 'c') {
    return (
      <div className="space-y-6">
        {lead}
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <NextSteps steps={steps} />
          <div className="flex min-w-0 flex-col gap-6">
            <NeedsWork today={today} />
            <WeekSection today={today} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
        {lead}
        <NextSteps steps={steps} />
      </div>
      <div className="flex min-w-0 flex-col gap-6 lg:col-span-4">
        <div className="max-lg:hidden">
          <WeekSection today={today} />
        </div>
        <NeedsWork today={today} />
        <div className="max-lg:hidden">
          <Forecast forecast={today.forecast} />
        </div>
      </div>
    </div>
  );
}
