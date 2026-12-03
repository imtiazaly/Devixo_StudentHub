import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Mail, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Button from "../components/ui/Button";

const ROLE_OPTIONS = [
  { value: "user", label: "User (Standard Access)" },
  { value: "admin", label: "Admin (Full Management)" },
];

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) {
      next.name = "Please enter your full name";
    } else if (form.name.trim().length < 2) {
      next.name = "Name must be at least 2 characters long";
    }

    if (!form.email.trim()) {
      next.email = "Please enter your email address";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address (e.g. you@example.com)";
    }

    if (!form.password) {
      next.password = "Please create a password";
    } else if (form.password.length < 6) {
      next.password = "Password must be at least 6 characters long";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (apiError) setApiError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      });
      showToast("Account created successfully");
      navigate("/", { replace: true });
    } catch (err) {
      setApiError(
        err.response?.data?.message || "Registration failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Join StudentHub to start managing student records."
    >
      {apiError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Full Name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Ali Raza"
          leftIcon={<User className="size-4" aria-hidden="true" />}
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />

        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          leftIcon={<Mail className="size-4" aria-hidden="true" />}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <PasswordInput
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder="Minimum 6 characters"
          showStrength
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <Select
          label="Role"
          name="role"
          value={form.role}
          onChange={handleChange}
          options={ROLE_OPTIONS}
        />

        <Button type="submit" loading={submitting} className="w-full" size="lg">
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-fg-muted">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}