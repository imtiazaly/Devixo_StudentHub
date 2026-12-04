import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Hash,
  Mail,
  Phone,
  Save,
  User,
} from "lucide-react";
import { useToast } from "../context/ToastContext";
import {
  createStudent,
  getStudentById,
  updateStudent,
} from "../services/studentService";
import PageHeader from "../components/PageHeader";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import Select from "../components/ui/Select";
import Skeleton from "../components/ui/Skeleton";

const INITIAL_FORM = {
  name: "",
  email: "",
  rollNumber: "",
  phone: "",
  course: "",
  status: "active",
};

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "graduated", label: "Graduated" },
];

function validateField(name, value) {
  const trimmed = String(value ?? "").trim();
  switch (name) {
    case "name":
      if (!trimmed) return "Student name is required";
      if (trimmed.length < 2) return "Name must be at least 2 characters";
      return "";
    case "email":
      if (!trimmed) return "Email address is required";
      if (!/^\S+@\S+\.\S+$/.test(trimmed)) return "Enter a valid email address";
      return "";
    case "rollNumber":
      if (!trimmed) return "Roll number is required";
      if (trimmed.length < 2)
        return "Roll number must be at least 2 characters";
      return "";
    case "course":
      if (!trimmed) return "Course or department is required";
      if (trimmed.length < 2) return "Course must be at least 2 characters";
      return "";
    case "phone":
      if (trimmed.length > 20) return "Phone cannot exceed 20 characters";
      return "";
    default:
      return "";
  }
}

function FormSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-8 w-56" />
      </div>
      {Array.from({ length: 2 }).map((_, idx) => (
        <Card key={idx}>
          <CardHeader>
            <Skeleton className="h-5 w-44" />
            <Skeleton className="mt-1 h-4 w-64" />
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function StudentForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [initialForm, setInitialForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let isMounted = true;

    getStudentById(id)
      .then((res) => {
        if (!isMounted) return;
        const s = res.data.data.student;
        const loaded = {
          name: s.name || "",
          email: s.email || "",
          rollNumber: s.rollNumber || "",
          phone: s.phone || "",
          course: s.course || "",
          status: s.status || "active",
        };
        setForm(loaded);
        setInitialForm(loaded);
      })
      .catch((err) => {
        if (isMounted) {
          showToast(
            err.response?.data?.message || "Failed to load student",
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
  }, [id, isEdit, navigate, showToast]);

  const isDirty = useMemo(
    () =>
      Object.keys(INITIAL_FORM).some((key) => form[key] !== initialForm[key]),
    [form, initialForm],
  );

  useEffect(() => {
    if (!isDirty || submitting) return;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, submitting]);

  const validateAll = () => {
    const next = {};
    Object.keys(INITIAL_FORM).forEach((field) => {
      const msg = validateField(field, form[field]);
      if (msg) next[field] = msg;
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const msg = validateField(name, value);
    if (msg || errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: msg }));
    }
  };

  const handleAttemptLeave = () => {
    if (isDirty) {
      setLeaveModalOpen(true);
    } else {
      navigate("/students");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll()) return;

    setSubmitting(true);
    const payload = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      rollNumber: form.rollNumber.trim().toUpperCase(),
      phone: form.phone.trim(),
      course: form.course.trim(),
    };

    try {
      if (isEdit) {
        await updateStudent(id, payload);
        showToast("Student updated successfully");
      } else {
        await createStudent(payload);
        showToast("Student added successfully");
      }
      navigate("/students", { replace: true });
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to save student",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <FormSkeleton />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title={isEdit ? "Edit Student" : "Add Student"}
        description={
          isEdit
            ? "Update personal and academic details for this student."
            : "Register a new student record in the directory."
        }
        breadcrumbs={[
          { label: "Dashboard", to: "/" },
          { label: "Students", to: "/students" },
          { label: isEdit ? "Edit" : "New Student" },
        ]}
        actions={
          <>
            {isDirty && (
              <Badge variant="warning" dot>
                Unsaved changes
              </Badge>
            )}
            <Button
              variant="secondary"
              leftIcon={<ArrowLeft className="size-4" />}
              onClick={handleAttemptLeave}
            >
              Back
            </Button>
          </>
        }
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Personal & Contact Information</CardTitle>
            <CardDescription>
              Basic identity and contact details used for communication.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name *"
              name="name"
              type="text"
              placeholder="Ayesha Khan"
              leftIcon={<User className="size-4" aria-hidden="true" />}
              value={form.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.name}
            />

            <Input
              label="Email Address *"
              name="email"
              type="email"
              placeholder="student@example.com"
              leftIcon={<Mail className="size-4" aria-hidden="true" />}
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.email}
            />

            <Input
              label="Phone Number"
              name="phone"
              type="text"
              placeholder="0300-1234567"
              hint="Optional, up to 20 characters"
              leftIcon={<Phone className="size-4" aria-hidden="true" />}
              value={form.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.phone}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Academic Details</CardTitle>
            <CardDescription>
              Enrollment identifier, program, and current academic status.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Roll Number *"
              name="rollNumber"
              type="text"
              placeholder="CS-2026-001"
              className="[&_input]:uppercase"
              leftIcon={<Hash className="size-4" aria-hidden="true" />}
              value={form.rollNumber}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.rollNumber}
            />

            <Input
              label="Course / Department *"
              name="course"
              type="text"
              placeholder="Computer Science"
              leftIcon={<BookOpen className="size-4" aria-hidden="true" />}
              value={form.course}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.course}
            />

            <Select
              label="Status"
              name="status"
              value={form.status}
              onChange={handleChange}
              options={STATUS_OPTIONS}
            />
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button
            variant="secondary"
            disabled={submitting}
            onClick={handleAttemptLeave}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={submitting}
            leftIcon={<Save className="size-4" />}
          >
            {isEdit ? "Update Student" : "Add Student"}
          </Button>
        </div>
      </form>

      <Modal
        open={leaveModalOpen}
        onClose={() => setLeaveModalOpen(false)}
        title="Discard unsaved changes?"
        description="You have unsaved changes in this form. If you leave now, those changes will be lost."
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setLeaveModalOpen(false)}
            >
              Keep Editing
            </Button>
            <Button variant="danger" onClick={() => navigate("/students")}>
              Discard Changes
            </Button>
          </>
        }
      >
        <p className="text-sm text-fg-muted">
          Click &ldquo;Keep Editing&rdquo; to save your progress, or discard to
          return to the student directory.
        </p>
      </Modal>
    </div>
  );
}
