import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { Spinner } from "@/components/tntui/ui/spinner"
import { cn } from "@/components/tntui/lib/cn"

const buttonVariants = cva(
  "target-44 group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-busy:pointer-events-none aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-(--btn-primary-bg) text-primary-foreground shadow-(--lift-primary) hover:bg-(--btn-primary-bg-hover) active:not-aria-[haspopup]:bg-(--btn-primary-bg-active) active:not-aria-[haspopup]:shadow-none",
        ink: "bg-foreground text-background hover:bg-foreground/85 aria-expanded:bg-foreground/85",
        outline:
          "border-border bg-background shadow-(--lift) active:not-aria-[haspopup]:shadow-none hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-accent dark:aria-expanded:bg-accent",
        secondary:
          "bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_8%)] text-secondary-foreground hover:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_13%)] aria-expanded:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_13%)] dark:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_16%)] dark:hover:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_22%)] dark:aria-expanded:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_22%)]",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-accent dark:aria-expanded:bg-accent",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-foreground underline decoration-border decoration-2 underline-offset-4 hover:decoration-foreground",
      },
      size: {
        default:
          "h-(--control-h) gap-1.5 px-(--control-px) has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-(--control-h-lg) gap-1.5 px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-(--control-h)",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-(--control-h-lg)",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Đang chạy: chặn bấm thêm, giữ nguyên bề rộng và giữ focus ở lại nút. */
    loading?: boolean
  }) {
  const content = loading ? (
    <>
      <span className="inline-flex items-center gap-[inherit] opacity-0">
        {children}
      </span>
      <Spinner role="presentation" aria-label={undefined} aria-hidden className="absolute" />
    </>
  ) : (
    children
  )

  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
      disabled={disabled || loading}
      {...(loading && { focusableWhenDisabled: true, "aria-busy": true })}
      // Không truyền `children` rỗng xuống: `render={<a>Trang 2</a>}` mang sẵn chữ của nó.
      {...(content !== undefined && { children: content })}
    />
  )
}

export { Button, buttonVariants }
