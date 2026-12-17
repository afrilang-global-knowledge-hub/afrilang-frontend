"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import CustomTextInput from "../ui/customtextinput";
import { IoMdArrowBack } from "react-icons/io";
import { FaCheck } from "react-icons/fa6";
import {
  adminResetPassword,
  AdminResetPasswordDTO,
  AdminResetPasswordResponse,
} from "../../../api/auth";

interface ResetPasswordFormState {
  newPassword: string;
  confirmPassword: string;
}

interface ResetPasswordFormErrors {
  newPassword?: string;
  confirmPassword?: string;
}

interface PasswordRequirement {
  id: string;
  label: string;
  met: boolean;
}

interface ResetPasswordFormProps {
  token?: string;
  email?: string;
  resetLinkSent?: boolean;
  onPasswordUpdated?: (email: string) => void;
  onBackToSignIn?: () => void;
  onRequestNewLink?: () => void;
}

const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  token: propToken,
  email: propEmail = "",
  resetLinkSent: propResetLinkSent,
  onPasswordUpdated,
  onBackToSignIn,
  onRequestNewLink,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = (propToken ?? searchParams.get("token") ?? "").trim();
  const email = (propEmail || searchParams.get("email") || "").trim();
  const hasToken = Boolean(token);
  const resetLinkSent =
    propResetLinkSent ?? (searchParams.get("sent") === "1" || Boolean(email));

  const showCheckEmailState = !hasToken;

  const [formData, setFormData] = useState<ResetPasswordFormState>({
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<ResetPasswordFormErrors>({});

  const resetPasswordMutation = useMutation<
    AdminResetPasswordResponse,
    Error,
    AdminResetPasswordDTO
  >({
    mutationFn: (payload) => adminResetPassword(payload),
    onSuccess: (response) => {
      const message =
        response.data?.message ||
        response.message ||
        "Your password has been updated. You can now sign in.";
      toast.success(message);

      if (onPasswordUpdated) {
        onPasswordUpdated(email);
      } else {
        const params = new URLSearchParams({ reset: "1" });
        if (email) params.set("email", email);
        router.push(`/auth/login?${params.toString()}`);
      }
    },
    onError: (error) => {
      toast.error(
        error.message || "Unable to reset password. Link may be invalid or expired.",
      );
    },
  });

  const isSubmitting = resetPasswordMutation.isPending;

  const passwordRequirements = useMemo<PasswordRequirement[]>(
    () => [
      {
        id: "length",
        label: "At least 8 characters",
        met: formData.newPassword.length >= 8,
      },
      {
        id: "uppercase",
        label: "One uppercase letter",
        met: /[A-Z]/.test(formData.newPassword),
      },
      {
        id: "lowercase",
        label: "One lowercase letter",
        met: /[a-z]/.test(formData.newPassword),
      },
      {
        id: "number",
        label: "One number",
        met: /[0-9]/.test(formData.newPassword),
      },
      {
        id: "special",
        label: "One special character (!@#$...)",
        met: /[^A-Za-z0-9]/.test(formData.newPassword),
      },
    ],
    [formData.newPassword],
  );

  const isPasswordValid = passwordRequirements.every((req) => req.met);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof ResetPasswordFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: ResetPasswordFormErrors = {};

    if (!formData.newPassword) {
      newErrors.newPassword = "New password is required";
    } else if (!isPasswordValid) {
      newErrors.newPassword = "Password does not meet all requirements";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.confirmPassword !== formData.newPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    if (!token) {
      toast.error("Missing reset token. Please use the reset link sent to your email.");
      return;
    }

    resetPasswordMutation.mutate({
      token,
      newPassword: formData.newPassword,
    });
  };

  const handleBack = () => {
    if (onBackToSignIn) {
      onBackToSignIn();
    } else {
      router.push("/auth/login");
    }
  };

  const handleRequestLinkAgain = () => {
    if (onRequestNewLink) {
      onRequestNewLink();
    } else {
      router.push("/auth/forgot-password");
    }
  };

  return (
    <section className="flex min-h-screen w-full flex-col items-center justify-center bg-white px-6 py-12 sm:px-12 lg:w-1/2">
      <div className="hidden lg:block" />

      <div className="w-full max-w-[440px]">
        <div className="mb-6">
          <p className="mb-2 font-inter text-[11px] font-normal tracking-[0.08em] text-[#1E152E] uppercase">
            Account recovery
          </p>
          <h1 className="mb-2 font-fraunces text-[34px] leading-tight text-[#1E152E] sm:text-[38px]">
            {showCheckEmailState ? "Check your email" : "Create new password"}
          </h1>
          <p className="text-sm text-[#17130F]">
            {showCheckEmailState
              ? "Open the reset link sent to your Gmail before setting a new password."
              : "Choose a strong password you haven’t used before."}
          </p>
        </div>

        {showCheckEmailState ? (
          <div className="space-y-5">
            <div className="rounded-[8px] border border-[#F3E8D8] bg-[#FDF9F3] px-4 py-3.5 text-xs leading-relaxed text-[#4F3480]">
              {email ? (
                <>
                  We sent a password reset link to{" "}
                  <span className="font-semibold">{email}</span>. It expires in 30
                  minutes.
                </>
              ) : resetLinkSent ? (
                <>
                  A password reset link has been sent to your Gmail address. Check your
                  inbox (and spam folder) and click the link to open the password reset
                  form.
                </>
              ) : (
                <>
                  No reset token was found in the link. Check your Gmail for a valid reset
                  link or request a new one.
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleRequestLinkAgain}
              className="h-[48px] w-full cursor-pointer rounded-[10px] bg-[#4F3480] text-sm font-semibold text-white transition-all duration-200 hover:bg-[#3b2366] active:scale-[0.99]"
            >
              Request another reset link
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <CustomTextInput
                id="newPassword"
                name="newPassword"
                type="password"
                label="New password"
                placeholder="At least 8 characters"
                value={formData.newPassword}
                onChange={handleChange}
                error={errors.newPassword}
                disabled={isSubmitting}
                labelClassName="text-[#17141D]"
                textColor="text-[#111827]"
                placeholderColor="placeholder:text-[#716B82]"
              />

              {formData.newPassword.length > 0 && (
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

            <CustomTextInput
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              label="Password"
              placeholder="Enter password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              disabled={isSubmitting}
              labelClassName="text-[#17141D]"
              textColor="text-[#111827]"
              placeholderColor="placeholder:text-[#716B82]"
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 h-[48px] w-full cursor-pointer rounded-[10px] bg-[#4F3480] text-sm font-semibold text-white transition-all duration-200 hover:bg-[#3b2366] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Resetting password..." : "Reset password"}
            </button>
          </form>
        )}

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={handleBack}
            disabled={isSubmitting}
            className="flex cursor-pointer items-center gap-1.5 font-inter text-xs font-semibold text-[#4F3480] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
          >
            <IoMdArrowBack className="h-4 w-4 shrink-0" />
            <span>Back to sign in</span>
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#77716B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4F3480]" />
          <span>Secure admin access</span>
        </div>
      </div>
    </section>
  );
};

export default ResetPasswordForm;
