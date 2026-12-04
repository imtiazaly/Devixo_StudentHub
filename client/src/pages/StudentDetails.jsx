import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  Hash,
  Mail,
  Pencil,
  Phone,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { deleteStudent, getStudentById } from "../services/studentService";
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
import Modal from "../components/ui/Modal";
import Skeleton from "../components/ui/Skeleton";

function DetailsSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-8 w-56" />
      </div>
      <Card className="overflow-hidden">
        <Skeleton className="h-24 w-full rounded-none" />
        <CardContent className="pt-0">
          <div className="-mt-10 flex items-end gap-4">
            <Skeleton className="size-16 rounded-full ring-4 ring-surface" />
            <div className="space-y-2 pb-1">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="space-y-4 p-6">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 p-6">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, href }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-fg-muted"
        aria-hidden="true"
      >
        <Icon className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-fg-muted">{label}</p>
        {href && value && value !== "—" ? (
          <a
            href={href}
            className="mt-0.5 block truncate text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
          >
            {value}
          </a>
        ) : (
          <p className="mt-0.5 truncate text-sm font-medium text-fg">
            {value || "—"}
          </p>
        )}
      </div>
    </div>
  );
}

export default function StudentDetails() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    getStudentById(id)
      .then((res) => {
        if (isMounted) setStudent(res.data.data.student);
      })
      .catch((err) => {
        if (isMounted) {
          showToast(
            err.response?.data?.message || "Student not found",
            "error",
          );
          navigate("/students", { replace: true });
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id, navigate, showToast]);

  const handleDelete = async () => {
    if (!student) return;
    setDeleting(true);
    try {
      await deleteStudent(student._id);
      showToast("Student deleted successfully");
      navigate("/students", { replace: true });
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to delete student",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <DetailsSkeleton />;
  }

  if (!student) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Student Profile"
        breadcrumbs={[
          { label: "Dashboard", to: "/" },
          { label: "Students", to: "/students" },
          { label: student.name },
        ]}
        actions={
          <>
            <Link to="/students">
              <Button
                variant="secondary"
                leftIcon={<ArrowLeft className="size-4" />}
              >
                Back
              </Button>
            </Link>
            {isAdmin && (
              <>
                <Link to={`/students/${student._id}/edit`}>
                  <Button leftIcon={<Pencil className="size-4" />}>Edit</Button>
                </Link>
                <Button
                  variant="danger"
                  leftIcon={<Trash2 className="size-4" />}
                  onClick={() => setDeleteOpen(true)}
                >
                  Delete
                </Button>
              </>
            )}
          </>
        }
      />

      <Card className="overflow-hidden">
        <div
          className="h-24 bg-linear-to-r from-brand-700 via-brand-600 to-indigo-600"
          aria-hidden="true"
        />
        <CardContent className="pt-0">
          <div className="-mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Avatar
                name={student.name}
                size="xl"
                className="ring-4 ring-surface"
              />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-bold text-fg">{student.name}</h2>
                  <StatusBadge status={student.status} />
                </div>
                <p className="mt-0.5 text-sm text-fg-muted">
                  {student.rollNumber} • {student.course}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact & Academic Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <InfoRow
              icon={Mail}
              label="Email Address"
              value={student.email}
              href={`mailto:${student.email}`}
            />
            <InfoRow
              icon={Phone}
              label="Phone Number"
              value={student.phone || "—"}
              href={student.phone ? `tel:${student.phone}` : undefined}
            />
            <InfoRow
              icon={Hash}
              label="Roll Number"
              value={student.rollNumber}
            />
            <InfoRow
              icon={BookOpen}
              label="Course / Department"
              value={student.course}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Record Metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <InfoRow
              icon={Calendar}
              label="Registered On"
              value={format(new Date(student.createdAt), "PPP")}
            />
            <InfoRow
              icon={Clock}
              label="Last Updated"
              value={format(new Date(student.updatedAt), "PPP")}
            />
            <InfoRow
              icon={UserCheck}
              label="Added By"
              value={
                student.createdBy?.name
                  ? `${student.createdBy.name}${student.createdBy.email ? ` (${student.createdBy.email})` : ""}`
                  : "System"
              }
            />
          </CardContent>
        </Card>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => !deleting && setDeleteOpen(false)}
        title="Delete Student"
        description="This action permanently removes the student record and cannot be undone."
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={deleting}
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Delete Student
            </Button>
          </>
        }
      >
        <p className="text-sm text-fg-muted">
          Are you sure you want to delete{" "}
          <strong className="text-fg">{student.name}</strong> (
          {student.rollNumber})?
        </p>
      </Modal>
    </div>
  );
}
