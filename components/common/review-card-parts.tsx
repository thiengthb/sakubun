import type { ReactNode } from 'react';
import { cn } from '@/components/tntui/lib/cn';
import { Badge } from '@/components/tntui/ui/badge';

// What every card of Ôn nhanh is made of, whatever it asks: a word, a pattern or a kanji.

/** The top of a card: what kind of item it is, then the question. */
export function CardHead({
  kind,
  level,
  isNew,
  children,
}: {
  kind: string;
  level?: string | null;
  isNew: boolean;
  /** The question. */
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="outline">{kind}</Badge>
        {level && <Badge variant="outline">{level}</Badge>}
        {isNew && <Badge variant="info">Mới</Badge>}
      </div>
      <p className="text-heading">{children}</p>
    </div>
  );
}

/** The back of a card: a grey area on a phone, a bordered card on a laptop (thien, 2026-12-29). */
export function CardBack({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'space-y-3 rounded-lg bg-muted p-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 md:border md:bg-card',
        className,
      )}
    >
      {children}
    </div>
  );
}
