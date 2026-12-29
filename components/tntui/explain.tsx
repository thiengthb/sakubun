'use client';

import * as React from 'react';
import { cn } from '@/components/tntui/lib/cn';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/tntui/ui/tooltip';

const INTERACTIVE =
  'a, button, label, summary, [role=button], [role=link], [role=option], [role=tab], [role^=menuitem], [tabindex]';

/** Cho Tab dừng ở chữ có lời giải thích, trừ khi nó đã nằm trong một thứ tự nhận focus: lồng hai điểm dừng là sai. */
function addTabStop(el: HTMLElement | null) {
  if (!el || el.hasAttribute('tabindex') || el.parentElement?.closest(INTERACTIVE)) return;
  el.tabIndex = 0;
}

/**
 * Bọc một phần tử để CHÍNH NÓ tự giải thích khi trỏ vào, khi nhận focus, và khi CHẠM trên điện thoại.
 *
 * Đây là cách DUY NHẤT được phép gắn lời giải thích vào nội dung có sẵn — luật
 * `explain-is-the-only-tooltip`. Ở sakubun từng có hai cơ chế mọc song song tại 26 chỗ: thuộc tính
 * `title=` của browser và Tooltip primitive dựng tay.
 *
 * Tooltip của Base UI cố ý không mở trên màn cảm ứng, vì chạm vào một nút là để bấm nút đó. Nên ở đây chia hai:
 *  - Bọc CHỮ (span, time, p…): chạm một cái thì lời giải thích hiện, chạm lần nữa hoặc chạm ra ngoài thì đóng.
 *  - Bọc NÚT hay LIÊN KẾT: chạm vẫn là bấm, lời giải thích không hiện. Vậy đừng để ở đó điều gì người dùng
 *    không đọc được ở chỗ khác; nút chỉ có icon thì `aria-label` vẫn bắt buộc.
 *  - Bọc chữ thì Tab cũng dừng ở đó, không thì người dùng bàn phím không đọc được. Chữ nằm sẵn trong một nút hay
 *    liên kết thì không thêm điểm dừng. Bảng dài không muốn dừng ở từng ô: đặt `tabIndex={-1}` trên phần tử con.
 * Tự nhận theo thẻ của phần tử con. Con là một component không bấm được (như `Badge`) thì truyền `tap`.
 *
 * Hai anh em, để chọn đúng cái:
 *  - `Explain` (ở đây) — nội dung CÓ SẴN tự giải thích. Không thêm affordance, không đổi layout.
 *  - `InfoTooltip`     — THÊM một nút (i) bên cạnh. Dùng khi không có phần tử nào để bọc, hoặc khi
 *                        lời giải thích nói về cả một mục chứ không về một control.
 *
 * Base UI dùng prop `render` thay cho `asChild` của Radix. Hệ quả giống nhau và là điều kiện để
 * component này dùng được: KHÔNG chèn thêm phần tử bọc, nên con giữ nguyên layout của nó — bọc một
 * flex item không làm vỡ hàng.
 */
export function Explain({
  children,
  text,
  side = 'top',
  align,
  className,
  tap,
  onOpenChange,
}: {
  /** Phần tử đang được giải thích — nhận thẳng props của trigger. */
  children: React.ReactNode;
  /** Nó là gì, dùng làm gì, con số đến từ đâu. Viết cho người nhìn nó lần thứ mười. */
  text: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Căn bong bóng dọc theo `side` — 'end' giữ một panel rộng nằm trong màn hình khi ở sát mép. */
  align?: 'start' | 'center' | 'end';
  /** Class thêm cho BONG BÓNG, không phải cho trigger. */
  className?: string;
  /** Chạm vào có mở lời giải thích không. Mặc định: có khi con là chữ, không khi con là nút hay liên kết. */
  tap?: boolean;
  /** Bắn khi bong bóng mở/đóng — cho một gợi ý tự đánh dấu đã đọc khi thật sự được xem. */
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = React.useState(false);
  /** Lúc ngón tay vừa đặt xuống: loại con trỏ, và lời giải thích đang mở hay không. */
  const press = React.useRef({ type: '', wasOpen: false });
  const id = React.useId();

  // Một phần tử không có gì để nói thì render nguyên trạng thay vì thành một bong bóng rỗng, nên
  // người gọi có thể truyền một mô tả có-thể-null mà không phải rẽ nhánh ở mọi chỗ gọi.
  if (!text) return <>{children}</>;

  const child = children as React.ReactElement;
  const opensOnTap =
    tap ?? (typeof child.type === 'string' && !['button', 'a', 'input', 'select'].includes(child.type));
  const change = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  return (
    <Tooltip
      open={open}
      onOpenChange={(next, details) => {
        // Chạm xong trình duyệt còn bắn vài sự kiện chuột giả, trong đó có "chuột vừa rời đi". Nghe theo thì bong
        // bóng vừa mở đã tắt. Mở bằng ngón tay thì chỉ đóng khi chạm lần nữa, chạm ra ngoài, hay bấm Esc.
        if (!next && press.current.type === 'touch' && details.reason === 'trigger-hover') return;
        change(next);
      }}
    >
      <TooltipTrigger
        render={child}
        // Base UI không nối bong bóng với chỗ mở, nên trình đọc màn hình không biết có lời giải thích.
        aria-describedby={open ? id : undefined}
        ref={opensOnTap ? addTabStop : undefined}
        className={
          opensOnTap
            ? 'outline-ring/55 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2'
            : undefined
        }
        {...(opensOnTap
          ? {
              closeOnClick: false,
              // Máy vừa có chuột vừa có màn chạm: chuột quay lại thì bong bóng lại theo chuột.
              onPointerEnter: (e: React.PointerEvent) => {
                if (e.pointerType === 'mouse') press.current.type = '';
              },
              // Loại con trỏ đọc ở pointerdown: `click` trên Safari cũ không mang theo nó.
              onPointerDown: (e: React.PointerEvent) => {
                // Chạm cũng đưa focus vào chữ, và focus tự mở bong bóng TRƯỚC khi `click` tới. Đọc `open` lúc
                // `click` thì cú chạm đầu tiên lại thành lệnh đóng.
                press.current = { type: e.pointerType, wasOpen: open };
              },
              onClick: () => {
                if (press.current.type === 'touch') change(!press.current.wasOpen);
              },
            }
          : {})}
      />
      <TooltipContent
        id={id}
        role="tooltip"
        side={side}
        align={align}
        className={cn('text-left leading-body break-words whitespace-normal', className)}
      >
        {text}
      </TooltipContent>
    </Tooltip>
  );
}
