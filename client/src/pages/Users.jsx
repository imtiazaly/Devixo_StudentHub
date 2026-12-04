import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  AlertCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  UserCog,
  Users as UsersIcon,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getUsers, updateUserRole } from "../services/userService";
import { cn } from "../lib/cn";
import PageHeader from "../components/PageHeader";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import Skeleton from "../components/ui/Skeleton";

const ROLE_FILTERS = [
  { value: "", label: "All" },
  { value: "admin", label: "Admins" },
  { value: "user", label: "Users" },
];

function UsersTableSkeleton() {
  return (
    <div className="divide-y divide-line">
      {Array.from({ length: 5 }).map((_, i) => (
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
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export default function Users() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [roleTarget, setRoleTarget] = useState(null);
  const [updating, setUpdating] = useState(false);

  const fetchUsers = useCallback(() => {
    setLoading(true);
    setError("");
    setReloadTick((n) => n + 1);
  }, []);

  useEffect(() => {
    let isMounted = true;

    getUsers()
      .then((res) => {
        if (!isMounted) return;
        setUsers(res.data.data.users);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        const msg = err.response?.data?.message || "Failed to load users";
        setError(msg);
        showToast(msg, "error");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reloadTick, showToast]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = !roleFilter || u.role === roleFilter;
      const matchesSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [users, search, roleFilter]);

  const handleConfirmRoleChange = async () => {
    if (!roleTarget) return;
    const nextRole = roleTarget.role === "admin" ? "user" : "admin";
    setUpdating(true);
    try {
      const res = await updateUserRole(roleTarget._id, nextRole);
      const updated = res.data.data.user;
      setUsers((prev) =>
        prev.map((u) => (u._id === updated._id ? updated : u)),
      );
      showToast(`${updated.name} is now ${updated.role}`);
      setRoleTarget(null);
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to update role",
        "error",
      );
    } finally {
      setUpdating(false);
    }
  };

  const hasFilters = Boolean(search.trim() || roleFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Permissions"
        description="Manage registered accounts and assign admin access."
        breadcrumbs={[{ label: "Dashboard", to: "/" }, { label: "Users" }]}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          className="w-full sm:max-w-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users by name or email..."
          aria-label="Search users"
          leftIcon={<Search className="size-4" aria-hidden="true" />}
          rightElement={
            search && (
              <button
                type="button"
                onClick={() => setSearch("")}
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
          aria-label="Filter by role"
          className="flex flex-wrap items-center gap-1.5"
        >
          {ROLE_FILTERS.map((chip) => {
            const active = roleFilter === chip.value;
            return (
              <button
                key={chip.label}
                type="button"
                aria-pressed={active}
                onClick={() => setRoleFilter(chip.value)}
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
          <UsersTableSkeleton />
        ) : error ? (
          <div className="p-6">
            <EmptyState
              icon={<AlertCircle className="size-6 text-red-500" />}
              title="Unable to load users"
              description={error}
              action={
                <Button
                  variant="secondary"
                  leftIcon={<RotateCcw className="size-4" />}
                  onClick={fetchUsers}
                >
                  Try Again
                </Button>
              }
            />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<UsersIcon className="size-6" />}
              title={hasFilters ? "No matching users" : "No users found"}
              description={
                hasFilters
                  ? "Try clearing your search or role filter."
                  : "Registered accounts will appear here."
              }
              action={
                hasFilters && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSearch("");
                      setRoleFilter("");
                    }}
                  >
                    Clear Filters
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-muted/60 text-xs uppercase text-fg-muted">
                <tr>
                  <th className="px-6 py-3 font-medium">User</th>
                  <th className="px-6 py-3 font-medium">Role</th>
                  <th className="px-6 py-3 font-medium">Joined</th>
                  <th className="px-6 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredUsers.map((u) => {
                  const isSelf =
                    u._id === currentUser?.id || u._id === currentUser?._id;

                  return (
                    <tr
                      key={u._id}
                      className="transition-colors hover:bg-surface-muted/50"
                    >
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate font-medium text-fg">
                                {u.name}
                              </p>
                              {isSelf && <Badge variant="info">You</Badge>}
                            </div>
                            <p className="truncate text-xs text-fg-muted">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge
                          variant={u.role === "admin" ? "brand" : "default"}
                          dot
                          className="capitalize"
                        >
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5 text-fg-muted">
                        {format(new Date(u.createdAt), "MMM d, yyyy")}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isSelf}
                          leftIcon={
                            u.role === "admin" ? (
                              <UserCog className="size-3.5" />
                            ) : (
                              <ShieldCheck className="size-3.5" />
                            )
                          }
                          onClick={() => setRoleTarget(u)}
                        >
                          {u.role === "admin" ? "Make User" : "Make Admin"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(roleTarget)}
        onClose={() => !updating && setRoleTarget(null)}
        title="Confirm Role Change"
        description="This updates the user's access level immediately."
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={updating}
              onClick={() => setRoleTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant={roleTarget?.role === "admin" ? "danger" : "primary"}
              loading={updating}
              onClick={handleConfirmRoleChange}
            >
              {roleTarget?.role === "admin"
                ? "Demote to User"
                : "Promote to Admin"}
            </Button>
          </>
        }
      >
        {roleTarget && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-lg border border-line bg-surface-muted/60 p-3">
              <Avatar name={roleTarget.name} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-fg">
                  {roleTarget.name}
                </p>
                <p className="truncate text-xs text-fg-muted">
                  {roleTarget.email}
                </p>
              </div>
            </div>
            <p className="text-sm text-fg-muted">
              Change role from{" "}
              <strong className="capitalize text-fg">{roleTarget.role}</strong>{" "}
              to{" "}
              <strong className="capitalize text-fg">
                {roleTarget.role === "admin" ? "user" : "admin"}
              </strong>
              ?
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
