"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import CustomTextInput from "../ui/customtextinput";
import { FaCheck } from "react-icons/fa6";
import { adminLogin, AdminLoginDTO, AdminLoginResponse } from "../../../api/auth";
import { useAuth } from "../../../contexts/AuthContext";

interface LoginFormState {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormErrors {
  email?: string;
  password?: string;
}

interface PasswordRequirement {
  id: string;
  label: string;
  met: boolean;
}

const LoginForm: React.FC = () => {
  const { login } = useAuth();
  const searchParams = useSearchParams();

  const passwordUpdated = searchParams.get("reset") === "1";
  const queryEmail = searchParams.get("email") || "";

  const [formData, setFormData] = useState<LoginFormState>({
    email: queryEmail,
    password: "",
    rememberMe: false,
  });

  useEffect(() => {
    if (queryEmail) {
      setFormData((prev) => (prev.email ? prev : { ...prev, email: queryEmail }));
    }
  }, [queryEmail]);

  const [errors, setErrors] = useState<LoginFormErrors>({});

  const loginMutation = useMutation<AdminLoginResponse, Error, AdminLoginDTO>({
    mutationFn: (payload) => adminLogin(payload),
    onSuccess: (response) => {
      if (response.success && response.data) {
        toast.success(response.message || "Login successful");
        login(response.data.admin, response.data.accessToken);
      } else {
        toast.error(response.message || "Login failed");
      }
    },
    onError: (error) => {
      toast.error(error.message || "Invalid email or password");
    },
  });

  const isSubmitting = loginMutation.isPending;

  const passwordRequirements = useMemo<PasswordRequirement[]>(
    () => [
      {
        id: "length",
        label: "At least 8 characters",
        met: formData.password.length >= 8,
      },
      {
        id: "uppercase",
        label: "One uppercase letter",
        met: /[A-Z]/.test(formData.password),
      },
      {
        id: "lowercase",
        label: "One lowercase letter",
        met: /[a-z]/.test(formData.password),
      },
      {
        id: "number",
        label: "One number",
        met: /[0-9]/.test(formData.password),
      },
      {
        id: "special",
        label: "One special character (!@#$...)",
        met: /[^A-Za-z0-9]/.test(formData.password),
      },
    ],
    [formData.password],
  );

  const isPasswordValid = passwordRequirements.every((req) => req.met);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name as keyof LoginFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: LoginFormErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!isPasswordValid) {
      newErrors.password = "Password does not meet all requirements";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    loginMutation.mutate({
      email: formData.email.trim(),
      password: formData.password,
    });
  };

  return (
    <section className="flex min-h-screen w-full flex-col items-center justify-between bg-white px-6 py-12 sm:px-12 lg:w-1/2">
      <div className="hidden lg:block" />

      <div className="w-full max-w-[440px]">
        <div className="mb-6">
          <p className="mb-2 font-inter text-[11px] tracking-[0.08em] text-[#1E152E] uppercase">
            ADMINISTRATION PORTAL
          </p>
          <h1 className="mb-2 font-fraunces text-[34px] leading-tight text-[#1E152E] sm:text-[38px]">
            Welcome back
          </h1>
          <p className="text-sm text-[#17130F]">
            Sign in to securely manage your learning platform.
          </p>
        </div>

        {passwordUpdated && (
          <div className="mb-5 rounded-[8px] border border-[#F3E8D8] bg-[#FDF9F3] px-4 py-3 text-xs text-[#4F3480]">
            Your password has been updated. You can now sign in.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <CustomTextInput
            id="email"
            name="email"
            type="email"
            label="Email address"
            placeholder="admin@academy.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            disabled={isSubmitting}
            labelClassName="text-[#17141D]"
            textColor="text-[#111827]"
            placeholderColor="placeholder:text-[#716B82]"
          />

          <div>
            <CustomTextInput
              id="password"
              name="password"
              type="password"
              label="Password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              disabled={isSubmitting}
              labelClassName="text-[#17141D]"
              textColor="text-[#111827]"
              placeholderColor="placeholder:text-[#716B82]"
            />

            {formData.password.length > 0 && (
              <div className="mt-2.5 space-y-1.5">
                <p className="text-[11px] text-[#6B7280]">Your password must include</p>
                <ul className="space-y-1">
                  {passwordRequirements.map((req) => (
                    <li
                      key={req.id}
                      className={`flex items-center gap-2 text-xs transition-colors ${
                        req.met ? "text-[#16623D]" : "text-[#6B7280]"
                      }`}
                    >
                      {req.met ? (
                        <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#16623D] text-white">
                          <FaCheck className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#D1D5DB]" />
                      )}
                      <span>{req.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <label
              htmlFor="rememberMe"
              className="inline-flex cursor-pointer items-center gap-2 select-none"
            >
              <input
                id="rememberMe"
                name="rememberMe"
                type="checkbox"
                checked={formData.rememberMe}
                onChange={handleChange}
                disabled={isSubmitting}
                className="h-4 w-4 cursor-pointer rounded border-gray-300 text-[#482C7A] accent-[#4F3480] focus:ring-[#482C7A]"
              />
              <span className="text-xs font-medium text-[#17130F]">Remember me</span>
            </label>

            <Link
              href="/auth/forgot-password"
              className="text-xs font-medium text-[#4F3480] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 h-[48px] w-full cursor-pointer rounded-[10px] bg-[#4F3480] text-sm font-semibold text-white transition-all duration-200 hover:bg-[#3b2366] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>

      <div className="mt-10 flex items-center gap-2 text-xs text-[#77716B]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4F3480]" />
        <span>Secure admin access</span>
      </div>
    </section>
  );
};

export default LoginForm;
