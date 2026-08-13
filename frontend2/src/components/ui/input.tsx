import { forwardRef } from "react"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Renders the error state. Pair with aria-describedby on the message. */
  invalid?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, invalid = false, ...props }, ref) => {
    return (
      <input
        type={type}
        aria-invalid={invalid || undefined}
        className={cn(
          // 44px tall to clear the touch target minimum. text-body is 15px,
          // which also stops iOS Safari zooming the page on focus.
          "flex h-11 w-full rounded-md border bg-white px-3.5 py-2 text-body text-ink-900",
          "placeholder:text-ink-400",
          "transition-colors duration-200",
          "focus:outline-none focus:ring-2 focus:ring-offset-0",
          "disabled:cursor-not-allowed disabled:bg-ink-50 disabled:opacity-60",
          invalid
            ? "border-danger-600 focus:border-danger-600 focus:ring-danger-600/30"
            : "border-ink-200 hover:border-ink-300 focus:border-navy-600 focus:ring-navy-600/25",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
