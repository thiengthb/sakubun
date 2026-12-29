import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/components/tntui/lib/cn"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit max-w-full shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring/55 focus-visible:outline-solid has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-foreground text-background [a]:hover:bg-foreground/80",
        secondary:
          "bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_4%)] text-secondary-foreground dark:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_12%)] [a]:hover:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_10%)] dark:[a]:hover:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_18%)]",
        destructive:
          "bg-destructive/10 text-destructive dark:bg-destructive/20 [a]:hover:bg-destructive/20",
        success: "bg-ok-wash text-ok [a]:hover:bg-ok/20",
        warning: "bg-warn-wash text-warn [a]:hover:bg-warn/20",
        info: "bg-info-wash text-info [a]:hover:bg-info/20",
        outline:
          "border-border text-foreground [a]:hover:bg-accent",
        ghost:
          "[a]:hover:bg-accent",
        link: "text-foreground underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
