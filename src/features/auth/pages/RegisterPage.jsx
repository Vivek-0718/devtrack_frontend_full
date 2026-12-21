import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import AuthLayout from "./AuthLayout.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Button from "../../../components/ui/Button.jsx";
import { authService, getRegisteredUser } from "../services/authService.js";
import { useAuthStore } from "../../../store/authStore.js";
import { getApiError } from "../../../services/api.js";

const schema = z
  .object({
    name: z.string().trim().min(2, "Name must contain at least 2 characters"),
    email: z.string().trim().email("Enter a valid email address"),
    password: z.string().min(8, "Password must contain at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const setSession = useAuthStore((state) => state.setSession);
  const navigate = useNavigate();
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });
  const register = useMutation({
    mutationFn: async ({ confirmPassword, ...payload }) => {
      const user = await authService.register(payload);
      try {
        const session = await authService.login({
          email: payload.email,
          password: payload.password,
        });
        return { user, session };
      } catch {
        return { user, session: null };
      }
    },
    onSuccess: () => {
      navigate("/login", {
        replace: true,
        state: { message: "Your account was created. Please sign in." },
      });
    },
    onError: (error) =>
      form.setError("root.server", {
        message: getApiError(error, "Could not create your account."),
      }),
  });

  return (
    <AuthLayout
      register
      title="Create your account"
      subtitle="Start organizing projects and collaborating with your team."
      footer={
        <>
          Already have an account?{" "}
          <Link
            className="font-semibold text-indigo-600 hover:text-indigo-700"
            to="/login"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit((values) => register.mutate(values))}
        noValidate
      >
        <FormField
          id="name"
          label="Full name"
          autoComplete="name"
          placeholder="Your full name"
          {...form.register("name")}
          error={form.formState.errors.name?.message}
        />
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
            autoComplete="new-password"
            placeholder="At least 8 characters"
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
        <FormField
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          {...form.register("confirmPassword")}
          error={form.formState.errors.confirmPassword?.message}
        />
        {form.formState.errors.root?.server && (
          <p
            role="alert"
            className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
          >
            {form.formState.errors.root.server.message}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={register.isPending}>
          {register.isPending && (
            <LoaderCircle size={17} className="animate-spin" />
          )}{" "}
          Create account
        </Button>
        <p className="text-center text-xs leading-5 text-slate-400">
          Your account is created with the default role assigned by the backend.
        </p>
      </form>
    </AuthLayout>
  );
}
