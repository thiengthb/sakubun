'use client';

import type { ReactNode } from 'react';
import { SpeakButton } from '@/components/common/speak-button';
import { SpokenLine } from '@/components/common/spoken-line';
import type { QuickCard } from '@/lib/app/quick-review';
import type { ItemKind } from '@/lib/library/item-kinds';
import { KanjiReviewCard } from '@/components/common/kanji-review-card';
import { AnswerList, AnswerOption } from '@/components/common/answer-option';
import type { Segment } from '@/lib/domain/sentence';
import { CardBack, CardHead } from '@/components/common/review-card-parts';
import { cn } from '@/components/tntui/lib/cn';
import { choiceLabel } from '@/lib/domain/quiz-class';
import { buildFuriganaMarkup } from '@/lib/japanese/furigana';
import type { RatingValue } from '@/lib/srs/srs';

// The one card of quick review (decision 0001, flashcard style B "context first"): the item stands
// in a real sentence, underlined on a flip card or blanked on a cloze, and the explanation opens
// below it once the learner has answered or asked to see it. A new item is met on an intro card: the
// explanation is open from the start and nothing is asked (docs/plans/2026-10-28-quick-review.md, C4).

export interface CardTts {
  voiceSpeaker?: number;
  speechRate?: number;
}

const QUESTION: Record<'intro' | 'flip' | 'bare' | 'cloze', Record<ItemKind, string>> = {
  intro: { VOCAB: 'Từ mới: đọc câu và nghĩa', GRAMMAR: 'Mẫu mới: đọc câu và cách dùng' },
  flip: { VOCAB: 'Từ gạch chân nghĩa là gì?', GRAMMAR: 'Mẫu gạch chân nói lên điều gì?' },
  // A flip card with no example sentence: the item stands alone.
  bare: { VOCAB: 'Từ này nghĩa là gì?', GRAMMAR: 'Mẫu này nói lên điều gì?' },
  cloze: { VOCAB: 'Chọn từ hợp với chỗ trống', GRAMMAR: 'Chọn mẫu hợp với chỗ trống' },
};

export function Sentence({
  segments,
  fill,
  showFurigana,
  lookup = false,
  hideTarget = false,
}: {
  segments: Segment[];
  fill: string | null;
  showFurigana: boolean;
  /** The hover lookup on its words (7.4b); `hideTarget` keeps the word under review out of it. */
  lookup?: boolean;
  hideTarget?: boolean;
}) {
  return (
    <p
      lang="ja"
      data-lookup={lookup || undefined}
      className="furigana text-2xl leading-loose font-medium sm:text-3xl"
    >
      {segments.map((s, i) => {
        if (s.mark === 'blank') {
          return fill ? (
            <span key={i} className="mx-0.5 border-b-2 border-ok font-semibold text-ok">
              {fill}
            </span>
          ) : (
            <span
              key={i}
              aria-label="chỗ trống"
              className="mx-1 inline-block h-lh w-16 border-b-2 border-foreground align-bottom"
            >
              {'​'}
            </span>
          );
        }
        const target =
          s.mark === 'target' &&
          'font-semibold underline decoration-selected decoration-2 underline-offset-8';
        const hide = (hideTarget && s.mark === 'target') || undefined;
        return s.reading ? (
          <ruby key={i} className={cn(target)} data-lookup-hide={hide}>
            {s.text}
            <rt className={showFurigana ? 'visible' : 'invisible'}>{s.reading}</rt>
          </ruby>
        ) : (
          <span key={i} className={cn(target)} data-lookup-hide={hide}>
            {s.text}
          </span>
        );
      })}
    </p>
  );
}

/** Tapping anywhere on the question plays it: a pointer shortcut to the speak button inside, which
 * stays the control for keyboard and screen reader. */
function TapToHear({
  active,
  className,
  children,
}: {
  active: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(active && 'cursor-pointer', className)}
      onClick={(e) => {
        if (!active || (e.target as HTMLElement).closest('button')) return;
        e.currentTarget.querySelector<HTMLButtonElement>('button')?.click();
      }}
    >
      {children}
    </div>
  );
}

export function spokenText(segments: Segment[], fill: string): string {
  return segments.map((s) => (s.mark === 'blank' ? fill : s.text)).join('');
}

export function ReviewCard({
  card,
  intro = false,
  picked,
  revealed,
  showFurigana,
  tts,
  onPick,
  suggested = null,
  onWritten,
}: {
  card: QuickCard;
  // Met for the first time: the answer is shown at once, and the card asks nothing.
  intro?: boolean;
  picked: string | null;
  revealed: boolean;
  showFurigana: boolean;
  tts: CardTts;
  onPick: (choiceId: string) => void;
  /** A kanji write card (KJ4): the pad's rating once written, and the callback that gives it. */
  suggested?: RatingValue | null;
  onWritten?: (rating: RatingValue) => void;
}) {
  if (card.mode === 'kanji')
    return (
      <KanjiReviewCard
        card={card}
        intro={intro}
        revealed={revealed}
        showFurigana={showFurigana}
        tts={tts}
        suggested={suggested}
        onWritten={onWritten}
      />
    );
  const kind: ItemKind = card.kind === 'VOCAB' ? 'VOCAB' : 'GRAMMAR';
  const answered = card.mode === 'cloze' ? picked !== null : revealed || intro;
  const segments = card.sentence?.segments ?? null;
  const ruby = buildFuriganaMarkup(card.expression, card.reading);
  // The question already shows a word's kanji, so its answer leads with the reading; a grammar
  // pattern leads with itself, since the sentence shows only one form of it, without the English
  // label some patterns carry (〜から（reason） is 〜から).
  const heading =
    card.kind === 'VOCAB' && card.reading ? card.reading : choiceLabel(card.expression);
  // A cloze puts back the text it blanked (より), not the pattern's name (〜より).
  const fill = card.mode === 'cloze' ? card.answer : card.expression;

  const translation = answered ? (card.sentence?.translation ?? null) : null;

  // The question in the upper part, the four answers at the foot of the screen on a phone, where the
  // thumb is; on a laptop right under the question. A phone reads the sentence from the left and picks
  // from one list, a laptop centres it over the tiles (thien judged both blind, 2026-12-29).
  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-6">
      <CardHead
        kind={card.kind === 'VOCAB' ? 'Từ vựng' : 'Ngữ pháp'}
        level={card.level}
        isNew={card.isNew}
      >
        {QUESTION[intro ? 'intro' : card.mode === 'flip' && !segments ? 'bare' : card.mode][kind]}
      </CardHead>
      {segments ? (
        <div>
          {/* The sentence plays when tapped; its button sits left, centred on the first line. A
              cloze stays silent until answered, since the sentence read aloud would give the
              answer away. */}
          <TapToHear
            active={card.mode === 'flip' || answered}
            className="flex items-start gap-2 py-8 text-2xl leading-loose sm:text-3xl md:justify-center md:py-16"
          >
            {(card.mode === 'flip' || answered) && (
              <span className="flex h-lh shrink-0 items-center">
                <SpeakButton
                  text={spokenText(segments, fill)}
                  label="Nghe câu"
                  speaker={tts.voiceSpeaker}
                  rate={tts.speechRate}
                />
              </span>
            )}
            <Sentence
              segments={segments}
              fill={card.mode === 'cloze' && answered ? fill : null}
              showFurigana={showFurigana}
              lookup
              hideTarget={!answered}
            />
          </TapToHear>
          {/* Once answered, the translation sits under the sentence it translates. Never before:
              it would give the answer away. */}
          {translation && (
            <p lang="vi" className="-mt-4 text-muted-foreground md:-mt-10 md:text-center">
              {translation}
            </p>
          )}
        </div>
      ) : (
        // No example sentence yet: the item alone, where its sentence would be.
        <TapToHear active className="flex flex-col gap-2 py-8 md:items-center md:py-16">
          <SpokenLine
            text={card.expression}
            ruby={ruby}
            showFurigana={showFurigana}
            speaker={tts.voiceSpeaker}
            rate={tts.speechRate}
            label="Nghe"
            className="text-2xl leading-loose font-semibold sm:text-3xl"
          />
          <p className="text-muted-foreground">Mục này chưa có câu ví dụ.</p>
        </TapToHear>
      )}

      {card.mode === 'cloze' && (
        // Once answered they move up under the sentence, making room for the answer card
        // (thien approved this in the U2b review, 2026-11-14).
        <AnswerList className={cn(!answered && 'max-sm:mt-auto')}>
          {card.choices.map((choice, i) => (
            <AnswerOption
              key={choice.itemId}
              index={i}
              label={choice.expression}
              answered={answered}
              isAnswer={choice.itemId === card.itemId}
              isPicked={choice.itemId === picked}
              onPick={() => onPick(choice.itemId)}
            />
          ))}
        </AnswerList>
      )}

      {answered && (
        <CardBack>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <SpokenLine
              text={heading}
              speakText={card.reading ?? card.expression}
              ruby={heading === card.expression ? ruby : null}
              showFurigana={showFurigana}
              speaker={tts.voiceSpeaker}
              rate={tts.speechRate}
              label="Nghe"
              className="text-2xl font-bold"
            />
            {card.hanviet && (
              <span className="text-sm font-medium text-muted-foreground uppercase">
                <span className="sr-only">Âm Hán Việt: </span>[{card.hanviet}]
              </span>
            )}
          </div>
          <p className="text-heading">{card.meaningVi}</p>
          {card.structure && (
            <p>
              <span className="text-muted-foreground">Cấu trúc</span>{' '}
              <span lang="ja">{card.structure}</span>
            </p>
          )}
          {card.note && (
            <p className="rounded-lg bg-warn-wash px-3 py-2">
              <span className="font-semibold">Lưu ý</span> {card.note}
            </p>
          )}
        </CardBack>
      )}
    </div>
  );
}
