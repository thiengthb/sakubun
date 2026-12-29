import { Plus } from 'lucide-react';
import { ExpandingIconButton } from '@/components/common/expanding-icon-button';

/** A list page's create action: plus, the word "Thêm", and a page of its own (no dialog). */
export function AddButton({
  href,
  className,
  variant = 'default',
}: {
  href: string;
  className?: string;
  /** `outline` on a page whose main button is another one. */
  variant?: 'default' | 'outline';
}) {
  return (
    <ExpandingIconButton
      href={href}
      icon={Plus}
      label="Thêm"
      variant={variant}
      className={className}
    />
  );
}
