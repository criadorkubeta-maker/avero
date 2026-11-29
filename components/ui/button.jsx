import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold tracking-[-0.01em] transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-accent to-primary text-primary-foreground shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.18),0_12px_26px_-14px_hsl(var(--primary)/0.95)] hover:brightness-[1.08] hover:shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.24),0_16px_30px_-14px_hsl(var(--primary)/1)]",
        destructive:
          "bg-gradient-to-b from-[hsl(0_84%_60%)] to-destructive text-destructive-foreground shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.16),0_12px_26px_-16px_hsl(var(--destructive)/0.95)] hover:brightness-[1.06]",
        outline:
          "border border-white/12 bg-white/[0.03] text-white shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.06)] hover:border-white/25 hover:bg-white/[0.07]",
        secondary:
          "border border-white/[0.08] bg-white/[0.06] text-white backdrop-blur-sm hover:bg-white/[0.1]",
        ghost: "text-muted-foreground hover:bg-white/[0.06] hover:text-white",
        link: "text-accent underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-4 text-[0.8rem]",
        lg: "h-12 px-7 text-[0.95rem]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    (<Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props} />)
  );
})
Button.displayName = "Button"

export { Button, buttonVariants }