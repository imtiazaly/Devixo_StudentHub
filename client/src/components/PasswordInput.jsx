import { useMemo, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import Input from "./ui/Input";
import { cn } from "../lib/cn";

const STRENGTH_LEVELS = [
  {
    label: "Weak",
    color: "bg-red-500",
    text: "text-red-600 dark:text-red-400",
  },
  {
    label: "Fair",
    color: "bg-amber-500",
    text: "text-amber-600 dark:text-amber-400",
  },
  {
    label: "Good",
    color: "bg-sky-500",
    text: "text-sky-600 dark:text-sky-400",
  },
  {
    label: "Strong",
    color: "bg-emerald-500",
    text: "text-emerald-600 dark:text-emerald-400",
  },
];

function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score += 1;
  if (
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password)
  ) {
    score += 1;
  }
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.max(1, Math.min(4, score));
}

export default function PasswordInput({
  showStrength = false,
  value = "",
  ...props
}) {
  const [visible, setVisible] = useState(false);

  const strength = useMemo(
    () => (showStrength ? getPasswordStrength(value) : 0),
    [showStrength, value],
  );
  const level = strength > 0 ? STRENGTH_LEVELS[strength - 1] : null;

  return (
    <div>
      <Input
        type={visible ? "text" : "password"}
        value={value}
        leftIcon={<Lock className="size-4" aria-hidden="true" />}
        rightElement={
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="rounded-md p-1 text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg"
          >
            {visible ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        }
        {...props}
      />

      {showStrength && value && level && (
        <div className="mt-2 space-y-1">
          <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={cn(
                  "h-1.5 rounded-full transition-colors",
                  step <= strength ? level.color : "bg-surface-muted",
                )}
              />
            ))}
          </div>
          <p className={cn("text-xs font-medium", level.text)}>
            Password strength: {level.label}
          </p>
        </div>
      )}
    </div>
  );
}
