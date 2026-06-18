import { Loader2, LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import FormError from "../components/FormError";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: "admin@example.com",
      password: "admin123",
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (values) => {
    setError("");
    try {
      await login(values.email, values.password);
      toast.success("Signed in successfully.");
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (err) {
      const message = getErrorMessage(err, "Login failed. Please check your credentials.");
      setError(message);
      toast.error(message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-10">
      <div className="w-full max-w-md rounded-lg border border-stone-200 bg-white p-6 shadow-soft">
        <div className="mb-6">
          <div className="mb-4 inline-flex rounded-lg bg-teal-50 p-3 text-teal-700">
            <LockKeyhole size={24} />
          </div>
          <h1 className="text-2xl font-semibold text-stone-950">Sign in</h1>
          <p className="mt-2 text-sm text-stone-500">admin@example.com / admin123</p>
        </div>

        {error ? <div className="error-box mb-4">{error}</div> : null}

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="field-label" htmlFor="email">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-2.5 text-stone-400" size={18} />
              <input
                id="email"
                type="email"
                className="field-input pl-10"
                autoComplete="email"
                {...register("email", {
                  required: "Email is required.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email address.",
                  },
                })}
              />
            </div>
            <FormError message={errors.email?.message} />
          </div>

          <div>
            <label className="field-label" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3 top-2.5 text-stone-400" size={18} />
              <input
                id="password"
                type="password"
                className="field-input pl-10"
                autoComplete="current-password"
                {...register("password", {
                  required: "Password is required.",
                  minLength: { value: 3, message: "Password must be at least 3 characters." },
                })}
              />
            </div>
            <FormError message={errors.password?.message} />
          </div>

          <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : null}
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
