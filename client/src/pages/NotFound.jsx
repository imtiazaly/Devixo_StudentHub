import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, FileQuestion, Home } from "lucide-react";
import Button from "../components/ui/Button";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-page p-4 text-fg">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-sm">
        <div
          className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
          aria-hidden="true"
        >
          <FileQuestion className="size-6" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          404 Error
        </p>
        <h1 className="mt-1 text-2xl font-bold text-fg">Page not found</h1>
        <p className="mt-2 text-sm text-fg-muted">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            variant="secondary"
            leftIcon={<ArrowLeft className="size-4" />}
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
          <Link to="/">
            <Button leftIcon={<Home className="size-4" />}>
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
