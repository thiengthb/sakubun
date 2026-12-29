'use client';

import * as React from 'react';

/**
 * Hàng ngang có còn vừa bề rộng của khối chứa nó không. Hết chỗ thì trả `true`, và chỗ gọi xếp các mục theo chiều dọc.
 *
 * Phải đo vì CSS không hỏi được "nội dung có vừa không": container query chỉ so với một con số định trước, mà con số đó đổi
 * theo chữ trong từng nút.
 *
 * CHỐNG RUNG: luôn đo cả hai số ở dạng hàng ngang, dù đang xếp dọc. Đo trên dạng đang hiện thì xếp dọc xong là "vừa", trở về
 * ngang lại là "không vừa", và nhóm nhảy qua lại mãi. Style tạm được trả lại trong cùng một nhịp nên không ai thấy.
 *
 * Trên server chưa đo được nên trả `false`. Khối chứa nằm chung hàng với thứ khác thì so với cả bề rộng của hàng.
 */
export function useStackWhenTight<T extends HTMLElement>(enabled: boolean, forwarded?: React.Ref<T>) {
  const ref = React.useRef<T>(null);
  const [tight, setTight] = React.useState(false);

  React.useImperativeHandle(forwarded, () => ref.current as T);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    let live = true;
    const measure = () => {
      if (live) setTight(isTight(el));
    };
    measure();

    const size = new ResizeObserver(measure);
    size.observe(el);
    if (el.parentElement) size.observe(el.parentElement);
    // Đang xếp dọc thì chữ đổi mà khối vẫn rộng như cũ, nên phải theo dõi riêng nội dung.
    const text = new MutationObserver(measure);
    text.observe(el, { childList: true, characterData: true, subtree: true });
    // Font tải xong thì chữ rộng ra mà khối chứa không đổi cỡ.
    void document.fonts?.ready.then(measure);

    return () => {
      live = false;
      size.disconnect();
      text.disconnect();
    };
  }, [enabled]);

  return [ref, enabled && tight] as const;
}

function isTight(el: HTMLElement) {
  const { flexDirection, width, maxWidth } = el.style;
  el.style.flexDirection = 'row';
  el.style.maxWidth = 'none';
  el.style.width = 'max-content';
  const need = el.offsetWidth;
  el.style.width = '100%';
  const have = el.offsetWidth;
  Object.assign(el.style, { flexDirection, width, maxWidth });
  return need > have;
}
