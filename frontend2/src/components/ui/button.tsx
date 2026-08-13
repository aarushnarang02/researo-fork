import { forwardRef } from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'accent' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

// The primary action is navy, not the accent colour. White on navy-600 is
// 12.56:1, and keeping mustard out of the primary slot is what stops the
// accent reading as decoration.
//
// `accent` puts navy text on a mustard fill (7.32:1). Mustard never carries
// white text — that pairing is 2.38:1 and was the source of the unreadable
// buttons in the previous stylesheet.
//
// `destructive` is a real danger red now. It used to be byte for byte
// identical to `default`, which meant deleting something looked exactly like
// confirming it.
const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  default:
    "bg-navy-600 text-white shadow-sm hover:bg-navy-700 active:bg-navy-800",
  accent:
    "bg-mustard-500 text-navy-900 shadow-sm hover:bg-mustard-400 active:bg-mustard-600 active:text-white",
  destructive:
    "bg-danger-600 text-white shadow-sm hover:bg-danger-700 active:bg-danger-800",
  outline:
    "border border-ink-200 bg-white text-ink-900 hover:border-ink-300 hover:bg-ink-50 active:bg-ink-100",
  secondary:
    "bg-ink-100 text-ink-900 hover:bg-ink-200 active:bg-ink-300",
  ghost:
    "text-ink-700 hover:bg-ink-100 hover:text-ink-900 active:bg-ink-200",
  link:
    "text-navy-600 underline-offset-4 hover:underline",
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  // 44px tall so it clears the minimum touch target on a phone.
  default: "h-11 px-5 text-body",
  sm: "h-9 px-3.5 text-small",
  lg: "h-12 px-7 text-body-lg",
  icon: "h-11 w-11",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    const baseClasses =
      "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium " +
      "transition-colors duration-200 " +
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-600 focus-visible:ring-offset-2 " +
      "disabled:pointer-events-none disabled:opacity-50 " +
      "[&_svg]:size-4 [&_svg]:shrink-0";

    return (
      <button
        className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
