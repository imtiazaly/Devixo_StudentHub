const SIZE_CLASSES = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-10 w-10 border-4",
};

export default function Spinner({ fullPage = false, size = "md" }) {
  const spinner = (
    <span
      className={`inline-block animate-spin rounded-full border-slate-200 border-t-blue-600 ${SIZE_CLASSES[size] || SIZE_CLASSES.md}`}
      aria-label="Loading"
    />
  );

  if (fullPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        {spinner}
      </div>
    );
  }

  return spinner;
}
