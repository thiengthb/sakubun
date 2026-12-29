'use client';

import { useSyncExternalStore, type ComponentType } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/core/utils';

export interface BottomNavTab {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  active: boolean;
  /** A count on the tab (Ôn nhanh: the cards due); nothing shows at 0. */
  badge?: number;
  /** What the count means, read after the label by a screen reader. */
  badgeLabel?: (count: number) => string;
}

// The phone's tab bar, after tntui's shells/bottom-nav: icons alone, the open tab darker, no brand
// colour (thien's blind picks of 2026-12-29, tntui docs/taste.md; labels under the icons lost). The
// name of each tab stays for screen readers. From md the sidebar takes over. It steps aside while the
// keyboard is up. A study session keeps it, like every other page (thien, 2026-11-13).
export function BottomNav({ tabs }: { tabs: readonly BottomNavTab[] }) {
  const typing = useSyncExternalStore(subscribeFocus, typingNow, () => false);
  if (typing) return null;

  return (
    <nav
      aria-label="Điều hướng chính"
      data-bottom-nav=""
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto flex h-14 max-w-md">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const count = tab.badge ?? 0;
          return (
            <li key={tab.href} className="min-w-0 flex-1">
              <Link
                href={tab.href}
                aria-current={tab.active ? 'page' : undefined}
                className={cn(
                  'relative flex h-full items-center justify-center rounded-md text-muted-foreground -outline-offset-2 select-none',
                  tab.active && 'text-foreground',
                )}
              >
                <Icon className="size-5" aria-hidden />
                <span className="sr-only">{tab.label}</span>
                {count > 0 && (
                  <>
                    <span
                      aria-hidden
                      data-badge=""
                      className="absolute top-2 left-1/2 ml-1.5 min-w-4 rounded-full bg-foreground px-1 text-center text-caption2 leading-4 font-medium text-background tabular-nums"
                    >
                      {count > 99 ? '99+' : count}
                    </span>
                    {tab.badgeLabel && <span className="sr-only">, {tab.badgeLabel(count)}</span>}
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// The keyboard is up while focus sits in a place that types text.
const NOT_TEXT = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);

function focusTypes(): boolean {
  const el = document.activeElement;
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) return !NOT_TEXT.has(el.type);
  return el instanceof HTMLElement && el.isContentEditable;
}

// The bar comes back a moment after a field loses focus, not at once: a tap on a button under the
// field blurs it on press, and a bar that came back right then would take the release, so the
// button's click would land on a tab instead. The button takes focus on that same press, so the
// state is kept here and only a text field's focus changes it at once.
const RETURN_DELAY_MS = 250;

let typing = false;
const typingNow = () => typing;

function subscribeFocus(onChange: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const settle = () => {
    if (typing === focusTypes()) return;
    typing = !typing;
    onChange();
  };
  typing = focusTypes();
  const onFocusIn = () => {
    if (!focusTypes()) return;
    clearTimeout(timer);
    settle();
  };
  const onFocusOut = () => {
    clearTimeout(timer);
    timer = setTimeout(settle, RETURN_DELAY_MS);
  };
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);
  return () => {
    clearTimeout(timer);
    document.removeEventListener('focusin', onFocusIn);
    document.removeEventListener('focusout', onFocusOut);
  };
}
