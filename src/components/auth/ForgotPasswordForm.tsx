"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import CustomTextInput from "../ui/customtextinput";
import { IoMdArrowBack } from "react-icons/io";
import {
  adminForgotPassword,
  AdminForgotPasswordDTO,
  AdminForgotPasswordResponse,
} from "../../../api/auth";

interface ForgotPasswordFormState {
  email: string;
}

interface ForgotPasswordFormErrors {
  email?: string;
}

interface ForgotPasswordFormProps {
  onSuccess?: (email: string) => void;
  onBackToSignIn?: () => void;
}

const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  onSuccess,
  onBackToSignIn,
}) => {
  const router = useRouter();

  const [formData, setFormData] = useState<ForgotPasswordFormState>({
    email: "",
  });

  const [errors, setErrors] = useState<ForgotPasswordFormErrors>({});

  const forgotPasswordMutation = useMutation<
    AdminForgotPasswordResponse,
    Error,
    AdminForgotPasswordDTO
  >({
    mutationFn: (payload) => adminForgotPassword(payload),
    onSuccess: (response, variables) => {
      const message =
        response.data?.message ||
        response.message ||
        `A reset link has been sent to ${variables.email}.`;
      toast.success(message);

      if (onSuccess) {
        onSuccess(variables.email);
      } else {
        router.push(
          `/auth/reset-password?email=${encodeURIComponent(variables.email)}&sent=1`,
        );
      }
    },
    onError: (error) => {
      toast.error(error.message || "Unable to send password reset link.");
    },
  });

  const isSubmitting = forgotPasswordMutation.isPending;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof ForgotPasswordFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: ForgotPasswordFormErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    forgotPasswordMutation.mutate({
      email: formData.email.trim(),
    });
  };

  const handleBack = () => {
    if (onBackToSignIn) {
      onBackToSignIn();
    } else {
      router.push("/auth/login");
    }
  };

  return (
    <section className="flex min-h-screen w-full flex-col items-center justify-between bg-white px-6 py-12 sm:px-12 lg:w-1/2">
      <div className="hidden lg:block" />

      <div className="w-full max-w-[440px]">
        <div className="mb-8">
          <p className="mb-2 font-inter text-[11px] tracking-[0.08em] text-[#1E152E] uppercase">
            Account recovery
          </p>
          <h1 className="mb-2 font-fraunces text-[34px] leading-tight text-[#1E152E] sm:text-[38px]">
            Forgot password?
          </h1>
          <p className="text-sm text-[#17130F]">
            Enter your admin email and we’ll send you a secure reset link.
          </p>
        </div>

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

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 h-[48px] w-full cursor-pointer rounded-[10px] bg-[#4F3480] text-sm font-semibold text-white transition-all duration-200 hover:bg-[#3b2366] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Sending reset link..." : "Send reset link"}
          </button>
        </form>
      </div>

      <button
        type="button"
        onClick={handleBack}
        disabled={isSubmitting}
        className="mt-10 flex cursor-pointer items-center gap-1 font-inter text-[11px] font-bold text-[#4F3480] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
      >
        <IoMdArrowBack className="h-4 w-4 shrink-0" />
        <span>Back to sign in</span>
      </button>

      <div className="mt-10 flex items-center gap-2 text-xs text-[#77716B]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4F3480]" />
        <span>Secure admin access</span>
      </div>
    </section>
  );
};

export default ForgotPasswordForm;
