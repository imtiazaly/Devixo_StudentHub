import { CheckCircle2, GraduationCap } from "lucide-react";

const HIGHLIGHTS = [
  "Centralized student directory with instant search & filters",
  "Visual analytics for enrollment trends and status breakdown",
  "Role-based access control for admins and staff members",
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen bg-page text-fg">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-linear-to-br from-brand-700 via-brand-600 to-indigo-800 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
            <GraduationCap className="size-6" aria-hidden="true" />
          </div>
          <span className="text-xl font-bold tracking-tight">StudentHub</span>
        </div>

        <div className="max-w-md space-y-6">
          <h2 className="text-3xl font-bold leading-tight tracking-tight">
            Manage student records with clarity and speed.
          </h2>
          <p className="text-sm leading-relaxed text-brand-100">
            A modern workspace built for academic teams to track registrations,
            monitor statuses, and collaborate securely.
          </p>

          <ul className="space-y-3 pt-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-brand-200"
                  aria-hidden="true"
                />
                <span className="text-brand-50">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-brand-200">StudentHub Enterprise Portal</p>
      </div>

      <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-lg bg-brand-600 text-white">
              <GraduationCap className="size-5" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight text-fg">
              StudentHub
            </span>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-fg">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 text-sm text-fg-muted">{subtitle}</p>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
