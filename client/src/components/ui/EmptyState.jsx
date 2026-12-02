import { cn } from "../../lib/cn";

export default function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface/50 px-6 py-12 text-center",
        className,
      )}
    >
      {icon && (
        <div
          className="mb-4 flex size-12 items-center justify-center rounded-full bg-surface-muted text-fg-muted"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}

      {title && <h3 className="text-sm font-semibold text-fg">{title}</h3>}

      {description && (
        <p className="mt-1 max-w-sm text-sm text-fg-muted">{description}</p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
