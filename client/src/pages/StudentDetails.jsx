import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getStudentById } from "../services/studentService";
import Spinner from "../components/Spinner";
import StatusBadge from "../components/StatusBadge";

export default function StudentDetails() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!student) return null;

  const fields = [
    { label: "Roll Number", value: student.rollNumber },
    { label: "Email", value: student.email },
    { label: "Phone", value: student.phone || "—" },
    { label: "Course / Department", value: student.course },
    {
      label: "Registered On",
      value: new Date(student.createdAt).toLocaleDateString(),
    },
    {
      label: "Last Updated",
      value: new Date(student.updatedAt).toLocaleDateString(),
    },
    { label: "Added By", value: student.createdBy?.name || "System" },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{student.name}</h1>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-sm text-slate-500">{student.rollNumber}</span>
            <StatusBadge status={student.status} />
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            to="/students"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back
          </Link>
          {isAdmin && (
            <Link
              to={`/students/${student._id}/edit`}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Edit Student
            </Link>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {fields.map((item) => (
            <div key={item.label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                {item.label}
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
