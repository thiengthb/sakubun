import Link from 'next/link';
import type { ComponentProps } from 'react';
import type { VariantProps } from 'class-variance-authority';
import { cn } from '@/components/tntui/lib/cn';
import { buttonVariants } from '@/components/tntui/ui/button';

/**
 * A link that looks like a tntui button. tntui's Button is a real <button>; Base UI would give a link
 * drawn by it button semantics, so a link takes only its look. Screens on tntui use this; the others
 * keep ButtonLink (components/ui/button.tsx) until they move.
 */
export function ActionLink({
  className,
  variant,
  size,
  ...props
}: ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>) {
  return (
    <Link
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
