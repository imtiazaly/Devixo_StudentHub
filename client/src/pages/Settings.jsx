import {
  Check,
  LogOut,
  Mail,
  Monitor,
  Moon,
  Shield,
  Sun,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { cn } from "../lib/cn";
import PageHeader from "../components/PageHeader";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";

const THEME_CARDS = [
  {
    value: "light",
    label: "Light",
    description: "Bright surface with high contrast",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Low-glare palette for dim environments",
    icon: Moon,
  },
  {
    value: "system",
    label: "System",
    description: "Automatically match your OS setting",
    icon: Monitor,
  },
];

export default function Settings() {
  const { user, isAdmin, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Profile & Settings"
        description="View your account details and customize your workspace appearance."
        breadcrumbs={[{ label: "Dashboard", to: "/" }, { label: "Settings" }]}
      />

      <Card>
        <CardHeader>
          <CardTitle>Account Profile</CardTitle>
          <CardDescription>
            Your identity and assigned permission level in StudentHub.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar name={user?.name} size="xl" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="truncate text-lg font-bold text-fg">
                  {user?.name}
                </h2>
                <Badge
                  variant={isAdmin ? "brand" : "default"}
                  dot
                  className="capitalize"
                >
                  {user?.role}
                </Badge>
              </div>
              <p className="mt-0.5 text-sm text-fg-muted">{user?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-line pt-5 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-fg-muted">
                <User className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-fg-muted">Full Name</p>
                <p className="mt-0.5 truncate text-sm font-medium text-fg">
                  {user?.name || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-fg-muted">
                <Mail className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-fg-muted">Email</p>
                <p className="mt-0.5 truncate text-sm font-medium text-fg">
                  {user?.email || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-fg-muted">
                <Shield className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-fg-muted">Access Role</p>
                <p className="mt-0.5 text-sm font-medium capitalize text-fg">
                  {user?.role || "user"}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Choose how StudentHub looks across your devices.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {THEME_CARDS.map((option) => {
              const Icon = option.icon;
              const active = theme === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTheme(option.value)}
                  aria-pressed={active}
                  className={cn(
                    "relative flex flex-col items-start rounded-xl border p-4 text-left transition-all",
                    active
                      ? "border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20 dark:bg-brand-500/10"
                      : "border-line bg-surface hover:bg-surface-muted/60",
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <div
                      className={cn(
                        "flex size-9 items-center justify-center rounded-lg",
                        active
                          ? "bg-brand-600 text-white"
                          : "bg-surface-muted text-fg-muted",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </div>

                    {active && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-brand-600 text-white">
                        <Check className="size-3" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm font-semibold text-fg">
                    {option.label}
                  </p>
                  <p className="mt-0.5 text-xs text-fg-muted">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
          <CardDescription>
            Manage your current authenticated session.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-fg">
              Signed in to StudentHub
            </p>
            <p className="text-xs text-fg-muted">
              Signing out will clear your local session token on this browser.
            </p>
          </div>
          <Button
            variant="danger"
            leftIcon={<LogOut className="size-4" />}
            onClick={logout}
          >
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
