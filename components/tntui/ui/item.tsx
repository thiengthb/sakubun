"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/components/tntui/lib/cn"

import { Separator } from "@/components/tntui/ui/separator"

/** Item nằm trong ItemGroup thì tự là một mục của danh sách, để `role="list"` không bị rỗng. */
const ItemGroupContext = React.createContext(false)

function ItemGroup({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & {
  /** `bordered`: các hàng nằm chung một khung, có vạch ngăn. `default`: các hàng rời nhau. */
  variant?: "default" | "bordered"
}) {
  return (
    <ItemGroupContext.Provider value={props.role === undefined}>
    <div
      role="list"
      data-slot="item-group"
      data-variant={variant}
      className={cn(
        "group/item-group flex w-full flex-col gap-4 has-data-[size=sm]:gap-2.5 has-data-[size=xs]:gap-2",
        // Hàng bấm được nằm trong một lớp bọc, nên mỗi dòng dưới đây nhắm cả hàng lẫn hàng trong lớp bọc.
        variant === "bordered" && [
          "gap-0! rounded-lg border bg-card",
          "[&_[data-slot=item]]:rounded-none [&_[data-slot=item]]:-outline-offset-2",
          "[&>:not(:first-child)]:border-t-border [&>:not(:first-child)>[data-slot=item]]:border-t-border",
          "[&>:first-child]:rounded-t-lg [&>:first-child>[data-slot=item]]:rounded-t-lg",
          "[&>:last-child]:rounded-b-lg [&>:last-child>[data-slot=item]]:rounded-b-lg",
        ],
        className
      )}
      {...props}
    />
    </ItemGroupContext.Provider>
  )
}

function ItemSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      // Danh sách chỉ được chứa mục, nên vạch ngăn trong đó chỉ để nhìn.
      {...(React.useContext(ItemGroupContext) ? { role: "none", "aria-orientation": undefined } : {})}
      className={cn("my-2", className)}
      {...props}
    />
  )
}

const itemVariants = cva(
  "group/item flex w-full flex-wrap items-center rounded-lg border text-sm transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring/55 focus-visible:outline-solid [a]:transition-colors [a]:hover:bg-accent [button]:text-left [button]:hover:bg-accent pointer-coarse:[a]:min-h-11 pointer-coarse:[button]:min-h-11",
  {
    variants: {
      variant: {
        default: "border-transparent",
        outline: "border-border",
        muted: "border-transparent bg-muted/50",
      },
      size: {
        default: "gap-2.5 px-3 py-2.5",
        sm: "gap-2.5 px-3 py-2.5",
        xs: "gap-2 px-2.5 py-2 in-data-[slot=dropdown-menu-content]:p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Item({
  className,
  variant = "default",
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof itemVariants>) {
  const inList = React.useContext(ItemGroupContext) && props.role === undefined
  const row = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(itemVariants({ variant, size, className })),
        role: inList && !render ? "listitem" : undefined,
      },
      props
    ),
    render,
    state: {
      slot: "item",
      variant,
      size,
    },
  })
  // Item là liên kết hay nút thì phải giữ vai đó, nên vai mục danh sách nằm ở một lớp bọc không chiếm chỗ.
  return inList && render ? (
    <div role="listitem" className="contents">
      {row}
    </div>
  ) : (
    row
  )
}

const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-2 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "[&_svg:not([class*='size-'])]:size-4",
        image:
          "size-10 overflow-hidden rounded-sm group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-6 [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-1 group-data-[size=xs]/item:gap-0 [&+[data-slot=item-content]]:flex-none",
        className
      )}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn(
        "flex w-fit max-w-full min-w-0 items-center gap-2 wrap-anywhere text-sm leading-snug font-medium underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-left wrap-anywhere text-sm leading-normal font-normal text-muted-foreground group-data-[size=xs]/item:text-xs [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  )
}

function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
}
