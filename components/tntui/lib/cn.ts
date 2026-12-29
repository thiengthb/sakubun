import { createCn } from 'cn/config';

/**
 * `cn()` biết các tên cỡ riêng của tntui.
 *
 * Bản mặc định của gói `cn` đoán `text-subhead` là MÀU chữ, nên đặt cạnh `text-muted-foreground` thì cỡ bị
 * bỏ mất, im lặng. Khai tên ở đây thì hai class đứng chung được, và hai cỡ thì cái sau thắng.
 *
 * Thêm token mới thì thêm tên vào đây; test trong packages/guards so danh sách này với token đã build.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: [
        'caption2',
        'caption1',
        'footnote',
        'subhead',
        'callout',
        'body',
        'title3',
        'title2',
        'title1',
        'large-title',
      ],
      leading: [
        'caption2',
        'caption1',
        'footnote',
        'subhead',
        'callout',
        'body',
        'title3',
        'title2',
        'title1',
        'large-title',
      ],
      tracking: ['tight', 'snug', 'normal', 'label'],
      radius: ['base', 'control', 'card', 'sm', 'md', 'lg', 'xl', '2xl', 'full'],
      container: ['prose', 'narrow', 'wide', 'page'],
      ease: ['standard', 'enter', 'exit', 'overshoot', 'decelerate'],
      spacing: ['control', 'control-x', 'gutter', 'page-top'],
      shadow: ['lift', 'lift-primary'],
    },
  },
});
