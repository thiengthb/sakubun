'use client';

import { CircleCheck, CircleX } from 'lucide-react';
import { cn } from '@/components/tntui/lib/cn';
import { Kbd } from '@/components/tntui/ui/kbd';

/**
 * One answer of a cloze (docs/plans/2026-11-13-u2-study-session.md, U2b): a tile that sits up like a
 * tntui button and sinks when pressed, its key at the left. Once answered, the right answer turns
 * green, a wrong pick red, each with the solid mark of its state, and the rest step back.
 * `row` is the same answer as a line of a bordered list.
 */
export function AnswerOption({
  index,
  label,
  answered,
  isAnswer,
  isPicked,
  onPick,
  row = false,
}: {
  /** 0-based; shown as 1-4, the key that picks it. */
  index: number;
  label: string;
  answered: boolean;
  isAnswer: boolean;
  isPicked: boolean;
  onPick: () => void;
  row?: boolean;
}) {
  const wrong = answered && isPicked && !isAnswer;
  const right = answered && isAnswer;
  return (
    <button
      type="button"
      disabled={answered}
      onClick={onPick}
      className={cn(
        'flex min-h-14 items-center gap-3 px-4 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-ring',
        row
          ? 'w-full text-left -outline-offset-2 first:rounded-t-lg last:rounded-b-lg'
          : 'rounded-lg border bg-card focus-visible:outline-offset-2',
        !row && !answered && 'shadow-(--lift) active:translate-y-px active:shadow-none',
        !answered && 'hover:bg-muted dark:hover:bg-accent',
        right && 'border-ok/40 bg-ok-wash text-ok',
        wrong && 'border-destructive/40 bg-alert-wash text-destructive',
        answered && !right && !wrong && 'opacity-50',
      )}
    >
      <Kbd className={cn((right || wrong) && 'bg-transparent text-current')}>{index + 1}</Kbd>
      <span lang="ja" className={cn('min-w-0 flex-1 text-lg font-medium', !row && 'text-center')}>
        {label}
      </span>
      <span className="grid size-5 place-items-center">
        {right && <CircleCheck className="size-4" aria-hidden />}
        {wrong && <CircleX className="size-4" aria-hidden />}
      </span>
    </button>
  );
}
