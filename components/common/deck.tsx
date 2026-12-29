import type { ComponentProps } from 'react';
import { cn } from '@/components/tntui/lib/cn';

/**
 * A card lying on what is left of its deck: the edges of at most two more, no shadow (thien's pick for
 * tntui's card-deck). It is a sheet on a grey area, so in the dark it goes darker than the area.
 */
export function Deck({
  behind,
  className,
  children,
  ...props
}: ComponentProps<'div'> & {
  /** How many cards wait under this one. */
  behind: number;
}) {
  return (
    <div className="relative pb-3">
      {behind > 1 && (
        <span
          aria-hidden
          className="absolute inset-x-6 bottom-0 h-10 rounded-xl border bg-card opacity-60 dark:bg-background"
        />
      )}
      {behind > 0 && (
        <span
          aria-hidden
          className="absolute inset-x-3 bottom-1.5 h-10 rounded-xl border bg-card dark:bg-background"
        />
      )}
      <div
        className={cn('relative rounded-xl border bg-card dark:bg-background', className)}
        {...props}
      >
        {children}
      </div>
    </div>
  );
}
