import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/cn";

export default function Select({
  label,
  error,
  hint,
  options = [],
  placeholder,
  className,
  id,
  ref,
  children,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const messageId = `${selectId}-message`;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={selectId}
          className="mb-1.5 block text-sm font-medium text-fg"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            "h-10 w-full appearance-none rounded-lg border bg-surface pl-3 pr-9 text-sm text-fg transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
            error
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
              : "border-line focus:border-brand-500 focus:ring-brand-500/20",
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.length > 0
            ? options.map((opt) => (
                <option
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                >
                  {opt.label}
                </option>
              ))
            : children}
        </select>

        <ChevronDown
          className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4 text-fg-subtle"
          aria-hidden="true"
        />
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
