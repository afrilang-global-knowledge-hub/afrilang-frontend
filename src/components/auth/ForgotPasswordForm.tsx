"use client";

import React, { useState } from "react";
import CustomTextInput from "../ui/customtextinput";
import { IoMdArrowBack } from "react-icons/io";

interface ForgotPasswordFormState {
  email: string;
}

interface ForgotPasswordFormErrors {
  email?: string;
}

const ForgotPasswordForm: React.FC = () => {
  const [formData, setFormData] = useState<ForgotPasswordFormState>({
    email: "",
  });

  const [errors, setErrors] = useState<ForgotPasswordFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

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

    setIsSubmitting(true);
    try {
      // TODO: Connect forgot-password handler
      console.log("Submitting forgot password request:", formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col justify-center items-center px-6 sm:px-12 py-12">
      <div className="hidden lg:block" />

      <div className="w-full max-w-[440px]">
        <div className="mb-8">
          <p className="text-[11px] font-inter tracking-[0.08em] uppercase text-[#1E152E] mb-2">
          Account recovery
          </p>
          <h1 className="font-serif text-[34px] sm:text-[38px] font-bold text-[#1E152E] leading-tight mb-2">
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
            textColor="text-gray-100"
            placeholderColor="placeholder:text-[#716B82]"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-[48px] mt-2 rounded-[10px] bg-[#4F3480] hover:bg-[#3b2366] active:scale-[0.99] text-white text-sm font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? "Sending reset link..." : "Send reset link"}
          </button>
        </form>
      </div>

      <div className="flex items-center gap-1 font-inter font-bold text-[11px] text-[#4F3480] mt-10">
  <IoMdArrowBack className="h-4 w-4 shrink-0" />
  <span>Back to sign in</span>
</div>

      <div className="flex items-center gap-2 text-xs text-[#77716B] mt-10">
        <span className="w-1.5 h-1.5 rounded-full bg-[#4F3480]" />
        <span>Secure admin access</span>
      </div>
    </section>
  );
};

export default ForgotPasswordForm;