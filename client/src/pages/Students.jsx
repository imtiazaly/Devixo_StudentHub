import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { deleteStudent, getStudents } from "../services/studentService";
import { cn } from "../lib/cn";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import Skeleton from "../components/ui/Skeleton";

const STATUS_CHIPS = [
  { value: "", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "graduated", label: "Graduated" },
];

const PAGE_SIZES = [10, 20, 50];

const SORTABLE_COLUMNS = [
  { key: "name", label: "Student" },
  { key: "rollNumber", label: "Roll No" },
  { key: "course", label: "Course" },
  { key: "status", label: "Status" },
  { key: "createdAt", label: "Registered" },
];

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportStudentsToCsv(rows) {
  const headers = [
    "Name",
    "Email",
    "Roll Number",
    "Phone",
    "Course",
    "Status",
    "Registered",
  ];
  const lines = [
    headers.join(","),
    ...rows.map((s) =>
      [
        s.name,
        s.email,
        s.rollNumber,
        s.phone || "",
        s.course,
        s.status,
        s.createdAt ? format(new Date(s.createdAt), "yyyy-MM-dd") : "",
      ]
        .map(escapeCsvCell)
        .join(","),
    ),
  ];

  const blob = new Blob([`\uFEFF${lines.join("\n")}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `students-${format(new Date(), "yyyy-MM-dd")}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function getPageNumbers(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, "...", total];
  if (current >= total - 2)
    return [1, "...", total - 3, total - 2, total - 1, total];
  return [1, "...", current - 1, current, current + 1, "...", total];
}

function TableSkeleton({ rows = 6 }) {
  return (
    <div className="divide-y divide-line">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 px-6 py-4"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-8 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-44" />
            </div>
          </div>
          <Skeleton className="hidden h-4 w-20 sm:block" />
          <Skeleton className="hidden h-4 w-28 md:block" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export default function Students() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const status = searchParams.get("status") || "";
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const order = searchParams.get("order") === "asc" ? "asc" : "desc";
  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);
  const limit = PAGE_SIZES.includes(parseInt(searchParams.get("limit"), 10))
    ? parseInt(searchParams.get("limit"), 10)
    : 10;

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [reloadTick, setReloadTick] = useState(0);
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }

  const updateParams = useCallback(
    (updates, resetPage = false) => {
      setLoading(true);
      setError("");
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(updates).forEach(([key, val]) => {
            if (val === "" || val === null || val === undefined) {
              next.delete(key);
            } else {
              next.set(key, String(val));
            }
          });
          if (resetPage) next.delete("page");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlSearch) return;

    const timer = setTimeout(() => {
      updateParams({ search: trimmed }, true);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, updateParams]);

  const fetchStudents = useCallback(() => {
    setLoading(true);
    setError("");
    setReloadTick((n) => n + 1);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const params = { page, limit, sortBy, order };
    if (urlSearch) params.search = urlSearch;
    if (status) params.status = status;

    getStudents(params)
      .then((res) => {
        if (!isMounted) return;
        setStudents(res.data.data.students);
        setPagination(res.data.data.pagination);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        const msg = err.response?.data?.message || "Failed to load students";
        setError(msg);
        showToast(msg, "error");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [page, limit, sortBy, order, urlSearch, status, reloadTick, showToast]);

  const handleSort = (columnKey) => {
    const nextOrder =
      sortBy === columnKey
        ? order === "asc"
          ? "desc"
          : "asc"
        : columnKey === "createdAt"
          ? "desc"
          : "asc";
    updateParams({ sortBy: columnKey, order: nextOrder }, true);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setLoading(true);
    setError("");
    setSearchParams({}, { replace: true });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteStudent(deleteTarget._id);
      showToast("Student deleted successfully");
      setDeleteTarget(null);
      if (students.length === 1 && page > 1) {
        updateParams({ page: page - 1 });
      } else {
        fetchStudents();
      }
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to delete student",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Boolean(urlSearch || status);
  const pageNumbers = useMemo(
    () => getPageNumbers(pagination.page, pagination.totalPages),
    [pagination.page, pagination.totalPages],
  );

  const startItem =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students"
        description="Search, filter, sort, and manage all student records."
        breadcrumbs={[{ label: "Dashboard", to: "/" }, { label: "Students" }]}
        actions={
          <>
            <Button
              variant="secondary"
              leftIcon={<Download className="size-4" />}
              disabled={students.length === 0 || loading}
              onClick={() => {
                exportStudentsToCsv(students);
                showToast(`Exported ${students.length} students to CSV`);
              }}
            >
              Export CSV
            </Button>
            {isAdmin && (
              <Link to="/students/new">
                <Button leftIcon={<UserPlus className="size-4" />}>
                  Add Student
                </Button>
              </Link>
            )}
          </>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Input
          className="w-full lg:max-w-md"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name, email, roll number, or course..."
          aria-label="Search students"
          leftIcon={<Search className="size-4" aria-hidden="true" />}
          rightElement={
            searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  updateParams({ search: "" }, true);
                }}
                aria-label="Clear search"
                className="rounded-md p-1 text-fg-muted hover:bg-surface-muted hover:text-fg"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )
          }
        />

        <div
          role="group"
          aria-label="Filter by status"
          className="flex flex-wrap items-center gap-1.5"
        >
          {STATUS_CHIPS.map((chip) => {
            const active = status === chip.value;
            return (
              <button
                key={chip.label}
                type="button"
                aria-pressed={active}
                onClick={() => updateParams({ status: chip.value }, true)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-brand-600 text-white shadow-xs"
                    : "border border-line bg-surface text-fg-muted hover:bg-surface-muted hover:text-fg",
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <TableSkeleton />
        ) : error ? (
          <div className="p-6">
            <EmptyState
              icon={<AlertCircle className="size-6 text-red-500" />}
              title="Unable to load students"
              description={error}
              action={
                <Button
                  variant="secondary"
                  leftIcon={<RotateCcw className="size-4" />}
                  onClick={fetchStudents}
                >
                  Try Again
                </Button>
              }
            />
          </div>
        ) : students.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users className="size-6" />}
              title={
                hasActiveFilters
                  ? "No matching students found"
                  : "No students yet"
              }
              description={
                hasActiveFilters
                  ? "Try adjusting your search query or status filter."
                  : "Get started by adding your first student record."
              }
              action={
                hasActiveFilters ? (
                  <Button variant="secondary" onClick={handleClearFilters}>
                    Clear Filters
                  </Button>
                ) : isAdmin ? (
                  <Link to="/students/new">
                    <Button leftIcon={<UserPlus className="size-4" />}>
                      Add Student
                    </Button>
                  </Link>
                ) : null
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-surface-muted/60 text-xs uppercase text-fg-muted">
                  <tr>
                    {SORTABLE_COLUMNS.map((col) => {
                      const isSorted = sortBy === col.key;
                      const SortIcon = isSorted
                        ? order === "asc"
                          ? ArrowUp
                          : ArrowDown
                        : ArrowUpDown;

                      return (
                        <th
                          key={col.key}
                          aria-sort={
                            isSorted
                              ? order === "asc"
                                ? "ascending"
                                : "descending"
                              : "none"
                          }
                          className="px-6 py-3 font-medium"
                        >
                          <button
                            type="button"
                            onClick={() => handleSort(col.key)}
                            className={cn(
                              "inline-flex items-center gap-1.5 transition-colors hover:text-fg",
                              isSorted && "text-fg",
                            )}
                          >
                            {col.label}
                            <SortIcon
                              className={cn(
                                "size-3.5",
                                isSorted
                                  ? "text-brand-600 dark:text-brand-400"
                                  : "text-fg-subtle",
                              )}
                              aria-hidden="true"
                            />
                          </button>
                        </th>
                      );
                    })}
                    <th className="px-6 py-3 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {students.map((student) => (
                    <tr
                      key={student._id}
                      className="transition-colors hover:bg-surface-muted/50"
                    >
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={student.name} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-fg">
                              {student.name}
                            </p>
                            <p className="truncate text-xs text-fg-muted">
                              {student.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-fg-muted">
                        {student.rollNumber}
                      </td>
                      <td className="px-6 py-3.5 text-fg-muted">
                        {student.course}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={student.status} />
                      </td>
                      <td className="px-6 py-3.5 text-fg-muted">
                        {format(new Date(student.createdAt), "MMM d, yyyy")}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/students/${student._id}`}
                            aria-label={`View ${student.name}`}
                            className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-medium text-fg transition-colors hover:bg-surface-muted"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            View
                          </Link>
                          {isAdmin && (
                            <>
                              <Link
                                to={`/students/${student._id}/edit`}
                                aria-label={`Edit ${student.name}`}
                                className="inline-flex items-center gap-1 rounded-md border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
                              >
                                <Pencil
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                Edit
                              </Link>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(student)}
                                aria-label={`Delete ${student.name}`}
                                className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-400 dark:hover:bg-red-500/25"
                              >
                                <Trash2
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-line px-6 py-3.5 text-xs text-fg-muted sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span>
                  Showing <strong className="text-fg">{startItem}</strong>–
                  <strong className="text-fg">{endItem}</strong> of{" "}
                  <strong className="text-fg">{pagination.total}</strong>
                </span>

                <label className="inline-flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={limit}
                    onChange={(e) =>
                      updateParams({ limit: e.target.value }, true)
                    }
                    aria-label="Rows per page"
                    className="rounded-md border border-line bg-surface px-2 py-1 text-xs text-fg focus:border-brand-500 focus:outline-none"
                  >
                    {PAGE_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => updateParams({ page: page - 1 })}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                </Button>

                {pageNumbers.map((num, idx) =>
                  num === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-2">
                      ...
                    </span>
                  ) : (
                    <button
                      key={num}
                      type="button"
                      onClick={() => updateParams({ page: num })}
                      aria-current={
                        num === pagination.page ? "page" : undefined
                      }
                      className={cn(
                        "h-8 min-w-8 rounded-lg px-2 text-xs font-medium transition-colors",
                        num === pagination.page
                          ? "bg-brand-600 text-white"
                          : "text-fg-muted hover:bg-surface-muted hover:text-fg",
                      )}
                    >
                      {num}
                    </button>
                  ),
                )}

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => updateParams({ page: page + 1 })}
                  aria-label="Next page"
                >
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Student"
        description="This action permanently removes the student record and cannot be undone."
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deleting}
              onClick={handleConfirmDelete}
            >
              Delete Student
            </Button>
          </>
        }
      >
        {deleteTarget && (
          <div className="flex items-center gap-3 rounded-lg border border-line bg-surface-muted/60 p-3">
            <Avatar name={deleteTarget.name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-fg">
                {deleteTarget.name}
              </p>
              <p className="truncate text-xs text-fg-muted">
                {deleteTarget.rollNumber} • {deleteTarget.course}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
