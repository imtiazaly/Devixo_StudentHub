import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  GraduationCap,
  Search,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  getRegistrationTrends,
  getStudentStats,
} from "../services/studentService";
import { cn } from "../lib/cn";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import Skeleton from "../components/ui/Skeleton";

const RANGE_OPTIONS = [
  { value: 7, label: "7D" },
  { value: 30, label: "30D" },
  { value: 90, label: "90D" },
];

const STATUS_COLORS = {
  Active: "#10b981",
  Inactive: "#f59e0b",
  Graduated: "#6366f1",
};

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>

      <Skeleton className="h-10 w-full rounded-lg" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="space-y-3 p-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="size-9 rounded-lg" />
              </div>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-28" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <Skeleton className="h-5 w-44" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full rounded-lg" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-36" />
          </CardHeader>
          <CardContent>
            <Skeleton className="mx-auto size-48 rounded-full" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-44" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function ChartTooltip({ active, payload, label, isDate = false }) {
  if (!active || !payload?.length) return null;

  const formattedLabel =
    isDate && label ? format(parseISO(label), "MMM d, yyyy") : label;

  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-lg">
      {formattedLabel && (
        <p className="mb-1 font-medium text-fg">{formattedLabel}</p>
      )}
      {payload.map((entry) => (
        <p key={entry.name} className="flex items-center gap-2 text-fg-muted">
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: entry.color || entry.payload?.color }}
          />
          <span>{entry.name}:</span>
          <span className="font-semibold text-fg">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    graduated: 0,
  });
  const [recent, setRecent] = useState([]);
  const [trends, setTrends] = useState([]);
  const [days, setDays] = useState(30);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [trendsLoading, setTrendsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    Promise.all([getStudentStats(), getRegistrationTrends(30)])
      .then(([statsRes, trendsRes]) => {
        if (!isMounted) return;
        setStats(statsRes.data.data.stats);
        setRecent(statsRes.data.data.recentRegistrations);
        setTrends(trendsRes.data.data.trends);
      })
      .catch((err) => {
        if (isMounted) {
          showToast(
            err.response?.data?.message || "Failed to load dashboard",
            "error",
          );
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const handleRangeChange = (nextDays) => {
    if (nextDays === days) return;
    setDays(nextDays);
    setTrendsLoading(true);
    getRegistrationTrends(nextDays)
      .then((res) => {
        setTrends(res.data.data.trends);
      })
      .catch(() => {
        showToast("Failed to update registration chart", "error");
      })
      .finally(() => {
        setTrendsLoading(false);
      });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const query = search.trim();
    navigate(
      query ? `/students?search=${encodeURIComponent(query)}` : "/students",
    );
  };

  const donutData = useMemo(
    () =>
      [
        { name: "Active", value: stats.active, color: STATUS_COLORS.Active },
        {
          name: "Inactive",
          value: stats.inactive,
          color: STATUS_COLORS.Inactive,
        },
        {
          name: "Graduated",
          value: stats.graduated,
          color: STATUS_COLORS.Graduated,
        },
      ].filter((item) => item.value > 0),
    [stats],
  );

  const periodRegistrations = useMemo(
    () => trends.reduce((sum, item) => sum + item.count, 0),
    [trends],
  );

  if (loading) {
    return <DashboardSkeleton />;
  }

  const pct = (count) =>
    stats.total > 0
      ? `${Math.round((count / stats.total) * 100)}% of total`
      : "0% of total";

  const statCards = [
    {
      label: "Total Students",
      value: stats.total,
      subtext: `+${periodRegistrations} in last ${days} days`,
      icon: Users,
      iconBg:
        "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400",
    },
    {
      label: "Active",
      value: stats.active,
      subtext: pct(stats.active),
      icon: UserCheck,
      iconBg:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    },
    {
      label: "Inactive",
      value: stats.inactive,
      subtext: pct(stats.inactive),
      icon: UserMinus,
      iconBg:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    },
    {
      label: "Graduated",
      value: stats.graduated,
      subtext: pct(stats.graduated),
      icon: GraduationCap,
      iconBg: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of student records, enrollment trends, and recent registrations."
        actions={
          <>
            <Link to="/students">
              <Button
                variant="secondary"
                rightIcon={<ArrowRight className="size-4" />}
              >
                Directory
              </Button>
            </Link>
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

      <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row">
        <Input
          className="flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search students by name, email, roll number, or course..."
          leftIcon={<Search className="size-4" aria-hidden="true" />}
          aria-label="Search students"
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-fg-muted">
                    {card.label}
                  </p>
                  <div
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg",
                      card.iconBg,
                    )}
                    aria-hidden="true"
                  >
                    <Icon className="size-4" />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight text-fg">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-fg-muted">{card.subtext}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Registrations Over Time</CardTitle>
              <p className="mt-0.5 text-xs text-fg-muted">
                {periodRegistrations} new registrations in the last {days} days
              </p>
            </div>
            <div
              role="group"
              aria-label="Chart date range"
              className="inline-flex rounded-lg border border-line bg-surface-muted p-0.5"
            >
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleRangeChange(opt.value)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    days === opt.value
                      ? "bg-surface text-brand-600 shadow-xs dark:text-brand-400"
                      : "text-fg-muted hover:text-fg",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent>
            {trendsLoading ? (
              <Skeleton className="h-64 w-full rounded-lg" />
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={trends}
                    margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="regGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#6366f1"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#6366f1"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--line)"
                    />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(val) => format(parseISO(val), "MMM d")}
                      tick={{ fill: "var(--fg-muted)", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={24}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "var(--fg-muted)", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltip isDate />} />
                    <Area
                      type="monotone"
                      dataKey="count"
                      name="Registrations"
                      stroke="#6366f1"
                      strokeWidth={2}
                      fill="url(#regGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
            <p className="mt-0.5 text-xs text-fg-muted">
              Breakdown across all students
            </p>
          </CardHeader>
          <CardContent>
            {stats.total === 0 ? (
              <EmptyState
                className="border-0 py-8"
                icon={<Users className="size-5" />}
                title="No status data"
                description="Add students to see the status distribution."
              />
            ) : (
              <>
                <div className="relative h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={56}
                        outerRadius={80}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {donutData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-fg">
                      {stats.total}
                    </span>
                    <span className="text-xs text-fg-muted">Total</span>
                  </div>
                </div>

                <div className="mt-3 space-y-2 border-t border-line pt-3">
                  {donutData.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2 text-fg-muted">
                        <span
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.name}
                      </span>
                      <span className="font-semibold text-fg">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Registrations</CardTitle>
          <Link
            to="/students"
            className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
          >
            View all
          </Link>
        </CardHeader>

        {recent.length === 0 ? (
          <CardContent>
            <EmptyState
              icon={<Users className="size-6" />}
              title="No students registered yet"
              description="Once students are added, the latest registrations will appear here."
              action={
                isAdmin && (
                  <Link to="/students/new">
                    <Button leftIcon={<UserPlus className="size-4" />}>
                      Add First Student
                    </Button>
                  </Link>
                )
              }
            />
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-muted/60 text-xs uppercase text-fg-muted">
                <tr>
                  <th className="px-6 py-3 font-medium">Student</th>
                  <th className="px-6 py-3 font-medium">Roll No</th>
                  <th className="px-6 py-3 font-medium">Course</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Registered</th>
                  <th className="px-6 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recent.map((student) => (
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
                      <Link
                        to={`/students/${student._id}`}
                        className="font-medium text-brand-600 hover:underline dark:text-brand-400"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
