'use client';

import type { ReactNode } from 'react';
import { CircleCheck, CircleX } from 'lucide-react';
import { cn } from '@/components/tntui/lib/cn';
import { Kbd } from '@/components/tntui/ui/kbd';

/**
 * One answer of a cloze (docs/plans/2026-11-13-u2-study-session.md, U2b). On a phone it is a line of
 * one bordered list; on a laptop a tile that sits up like a button and sinks when pressed (thien
 * judged both blind, 2026-12-29). Once answered, the right answer turns green, a wrong pick red, each
 * with the solid mark of its state, and the rest step back.
 */
export function AnswerOption({
  index,
  label,
  answered,
  isAnswer,
  isPicked,
  onPick,
}: {
  /** 0-based; shown as 1-4, the key that picks it. */
  index: number;
  label: string;
  answered: boolean;
  isAnswer: boolean;
  isPicked: boolean;
  onPick: () => void;
}) {
  const wrong = answered && isPicked && !isAnswer;
  const right = answered && isAnswer;
  return (
    <button
      type="button"
      disabled={answered}
      onClick={onPick}
      className={cn(
        'flex min-h-14 w-full items-center gap-3 px-4 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-ring',
        'max-md:-outline-offset-2 max-md:first:rounded-t-lg max-md:last:rounded-b-lg',
        'md:rounded-lg md:border md:bg-card md:outline-offset-2',
        !answered && 'md:shadow-(--lift) md:active:translate-y-px md:active:shadow-none',
        !answered &&
          'hover:bg-muted md:hover:bg-muted dark:hover:bg-accent md:dark:hover:bg-accent',
        right && 'border-ok/40 bg-ok-wash text-ok md:bg-ok-wash',
        wrong && 'border-destructive/40 bg-alert-wash text-destructive md:bg-alert-wash',
        answered && !right && !wrong && 'opacity-50',
      )}
    >
      <Kbd className={cn((right || wrong) && 'bg-transparent text-current')}>{index + 1}</Kbd>
      <span lang="ja" className="min-w-0 flex-1 text-left text-lg font-medium md:text-center">
        {label}
      </span>
      <span className="grid size-5 place-items-center">
        {right && <CircleCheck className="size-4" aria-hidden />}
        {wrong && <CircleX className="size-4" aria-hidden />}
      </span>
    </button>
  );
}

/** The four answers: one bordered list on a phone, two columns of tiles on a laptop. */
export function AnswerList({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label="Chọn đáp án"
      className={cn(
        'max-md:divide-y max-md:rounded-lg max-md:border max-md:bg-card md:grid md:grid-cols-2 md:gap-3',
        className,
      )}
    >
      {children}
    </div>
  );
}
