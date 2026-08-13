import { forwardRef } from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'accent' | 'success' | 'danger' | 'outline';
  /** Uppercase caption styling, for status pills like ONGOING / OPEN. */
  status?: boolean;
}

// Tints, not saturated fills. A badge is a label, not a call to action —
// keeping them low contrast is what stops a list of cards turning into a
// fruit salad, which is most of why the old project cards read as noisy.
const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: "bg-ink-100 text-ink-700",
  accent: "bg-mustard-100 text-mustard-700",
  success: "bg-success-50 text-success-700",
  danger: "bg-danger-50 text-danger-700",
  outline: "border border-ink-200 text-ink-600",
};

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', status = false, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium",
        status ? "text-caption uppercase" : "text-small",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
)
Badge.displayName = "Badge"

export { Badge }
