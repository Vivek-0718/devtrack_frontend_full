import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import AuthLayout from "./AuthLayout.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Button from "../../../components/ui/Button.jsx";
import { getApiError } from "../../../services/api.js";
import { login as loginUser } from "../services/authFlow.js";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });
  const login = useMutation({
    mutationFn: loginUser,

    onSuccess: () => {
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
    },

    onError: (error) => {
      form.setError("root.server", {
        message:
          error.response?.status === 401
            ? "Email or password is incorrect."
            : getApiError(error),
      });
    },
  });

  return (
    <AuthLayout
      title="Sign in to your account"
      subtitle="Enter your details to open your workspace."
      footer={
        <>
          New to DevTrack?{" "}
          <Link
            className="font-semibold text-indigo-600 hover:text-indigo-700"
            to="/register"
          >
            Create an account
          </Link>
        </>
      }
    >
      {location.state?.message && (
        <p
          role="status"
          className="mb-4 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700"
        >
          {location.state.message}
        </p>
      )}
      <form
        className="space-y-5"
        onSubmit={form.handleSubmit((values) => login.mutate(values))}
        noValidate
      >
        <FormField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          {...form.register("email")}
          error={form.formState.errors.email?.message}
        />
        <div className="relative">
          <FormField
            id="password"
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            {...form.register("password")}
            error={form.formState.errors.password?.message}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-9 rounded-md p-1 text-slate-400 hover:text-slate-700"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        {form.formState.errors.root?.server && (
          <p
            role="alert"
            className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
          >
            {form.formState.errors.root.server.message}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending && (
            <LoaderCircle size={17} className="animate-spin" />
          )}{" "}
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}
