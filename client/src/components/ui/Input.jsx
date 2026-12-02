import { useId } from "react";
import { cn } from "../../lib/cn";

export default function Input({
  label,
  error,
  hint,
  leftIcon,
  rightElement,
  className,
  id,
  ref,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const messageId = `${inputId}-message`;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-fg"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-fg-subtle">
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            "h-10 w-full rounded-lg border bg-surface px-3 text-sm text-fg placeholder:text-fg-subtle transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
            error
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
              : "border-line focus:border-brand-500 focus:ring-brand-500/20",
            leftIcon && "pl-10",
            rightElement && "pr-10",
          )}
          {...props}
        />

        {rightElement && (
          <span className="absolute inset-y-0 right-2 flex items-center">
            {rightElement}
          </span>
        )}
      </div>

      {error ? (
        <p
          id={messageId}
          className="mt-1.5 text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-xs text-fg-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
