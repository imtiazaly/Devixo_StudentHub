import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import {
  createStudent,
  getStudentById,
  updateStudent,
} from "../services/studentService";
import Spinner from "../components/Spinner";

const INITIAL_FORM = {
  name: "",
  email: "",
  rollNumber: "",
  phone: "",
  course: "",
  status: "active",
};

export default function StudentForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let isMounted = true;

    getStudentById(id)
      .then((res) => {
        if (!isMounted) return;
        const s = res.data.data.student;
        setForm({
          name: s.name || "",
          email: s.email || "",
          rollNumber: s.rollNumber || "",
          phone: s.phone || "",
          course: s.course || "",
          status: s.status || "active",
        });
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

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Student name is required";
    else if (form.name.trim().length < 2)
      next.name = "Name must be at least 2 characters";

    if (!form.email.trim()) next.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email))
      next.email = "Enter a valid email";

    if (!form.rollNumber.trim()) next.rollNumber = "Roll number is required";
    else if (form.rollNumber.trim().length < 2)
      next.rollNumber = "Roll number must be at least 2 characters";

    if (!form.course.trim()) next.course = "Course is required";
    else if (form.course.trim().length < 2)
      next.course = "Course must be at least 2 characters";

    if (form.phone.trim().length > 20)
      next.phone = "Phone cannot exceed 20 characters";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (isEdit) {
        await updateStudent(id, form);
        showToast("Student updated successfully");
      } else {
        await createStudent(form);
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
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? "Edit Student" : "Add Student"}
          </h1>
          <p className="text-sm text-slate-500">
            {isEdit
              ? "Update student information"
              : "Register a new student record"}
          </p>
        </div>

        <Link
          to="/students"
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Back
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Full Name *
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Ayesha Khan"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="rollNumber"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Roll Number *
            </label>
            <input
              id="rollNumber"
              name="rollNumber"
              type="text"
              value={form.rollNumber}
              onChange={handleChange}
              placeholder="CS-2026-001"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {errors.rollNumber && (
              <p className="mt-1 text-xs text-red-600">{errors.rollNumber}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Email *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="student@example.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="phone"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Phone
            </label>
            <input
              id="phone"
              name="phone"
              type="text"
              value={form.phone}
              onChange={handleChange}
              placeholder="0300-1234567"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="course"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Course / Department *
            </label>
            <input
              id="course"
              name="course"
              type="text"
              value={form.course}
              onChange={handleChange}
              placeholder="Computer Science"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {errors.course && (
              <p className="mt-1 text-xs text-red-600">{errors.course}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="status"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Status
            </label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="graduated">Graduated</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link
            to="/students"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? (
              <Spinner size="sm" />
            ) : isEdit ? (
              "Update Student"
            ) : (
              "Add Student"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
