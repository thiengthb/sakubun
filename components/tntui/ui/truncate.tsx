'use client';

import { useCallback, useState, type ReactNode } from 'react';
import { cn } from '@/components/tntui/lib/cn';
import { Explain } from '@/components/tntui/explain';

/**
 * Truncate một dòng, CÓ ĐO: chỉ hiện tooltip (trỏ vào, hoặc chạm trên điện thoại) khi chữ thật sự tràn.
 *
 * Luật `text-must-truncate` đòi mọi chữ một dòng có thể vượt hộp phải truncate. Nhưng truncate không
 * thôi thì mất nội dung — nên nó đi kèm một lối xem đầy đủ. Và lối đó chỉ được xuất hiện khi CẦN:
 * một tooltip lặp lại đúng chữ đang hiện là nhiễu, và nó dạy người dùng rằng tooltip ở đây vô nghĩa.
 *
 * Đo bằng `scrollWidth > clientWidth` cộng `ResizeObserver`, không bằng cách đếm ký tự: số ký tự vừa
 * một hộp phụ thuộc font, cỡ chữ, và chữ nào — "mmm" rộng gấp ba "iii" ở cùng số ký tự.
 *
 * Nằm ở tầng `base` chứ không phải `patterns` vì nó là nguyên thuỷ: các pattern khác (bảng, breadcrumb,
 * menu) dựng lên trên nó.
 */
export function Truncate({
  children,
  full,
  className,
  side = 'bottom',
}: {
  children: ReactNode;
  /** Nội dung đầy đủ hiện trong tooltip; mặc định là `children` (dùng khi children là chuỗi). */
  full?: ReactNode;
  className?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
}) {
  const [overflow, setOverflow] = useState(false);

  // Ref dạng hàm, vì phần tử bị thay mới mỗi khi chuyển giữa có và không có lời giải thích. Đo một lần bằng effect thì
  // sau lần chuyển đầu tiên là đang theo dõi phần tử cũ, và hộp rộng ra rồi mà bong bóng vẫn còn.
  const watch = useCallback((el: HTMLSpanElement | null) => {
    if (!el) return;
    let live = true;
    const check = () => {
      if (live) setOverflow(el.scrollWidth > el.clientWidth + 1);
    };
    const size = new ResizeObserver(check);
    size.observe(el);
    // Chữ đổi hay font tải xong thì hộp vẫn rộng như cũ, nên ResizeObserver không báo.
    const text = new MutationObserver(check);
    text.observe(el, { childList: true, characterData: true, subtree: true });
    void document.fonts?.ready.then(check);
    return () => {
      live = false;
      size.disconnect();
      text.disconnect();
    };
  }, []);

  const span = (
    <span ref={watch} className={cn('block min-w-0 truncate', className)}>
      {children}
    </span>
  );

  if (!overflow) return span;
  return (
    <Explain text={full ?? children} side={side}>
      {span}
    </Explain>
  );
}
