import { forwardRef } from "react"
import { cn } from "@/lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Renders the error state. Pair with aria-describedby on the message. */
  invalid?: boolean;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, invalid = false, ...props }, ref) => {
    return (
      <textarea
        aria-invalid={invalid || undefined}
        className={cn(
          "flex min-h-[96px] w-full rounded-md border bg-white px-3.5 py-2.5 text-body text-ink-900",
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
Textarea.displayName = "Textarea"

export { Textarea }
