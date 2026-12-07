"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import CustomTextInput from "../ui/customtextinput";
import { FaCheck } from "react-icons/fa6";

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
  const [formData, setFormData] = useState<LoginFormState>({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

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

    setIsSubmitting(true);
    try {
    
      console.log("Submitting admin login:", formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col justify-between items-center px-6 sm:px-12 py-12">
     
      <div className="hidden lg:block" />

      <div className="w-full max-w-[440px]">
       
        <div className="mb-8">
          <p className="text-[11px] font-inter tracking-[0.08em] uppercase text-[#1E152E] mb-2">
            ADMINISTRATION PORTAL
          </p>
          <h1 className="font-serif text-[34px] sm:text-[38px] font-bold text-[#1E152E] leading-tight mb-2">
            Welcome back
          </h1>
          <p className="text-sm text-[#17130F]">
            Sign in to securely manage your learning platform.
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
                <p className="text-[11px] text-[#6B7280]">
                  Your password must include
                </p>
                <ul className="space-y-1">
                  {passwordRequirements.map((req) => (
                    <li
                      key={req.id}
                      className={`flex items-center gap-2 text-xs transition-colors ${
                        req.met ? "text-[#16623D]" : "text-[#6B7280]"
                      }`}
                    >
                    {req.met ? (
                        <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#16623D] text-white shrink-0">
                          <FaCheck className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="h-3.5 w-3.5 rounded-full border border-[#D1D5DB] shrink-0" />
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
              className="inline-flex items-center gap-2 cursor-pointer select-none"
            >
              <input
                id="rememberMe"
                name="rememberMe"
                type="checkbox"
                checked={formData.rememberMe}
                onChange={handleChange}
                disabled={isSubmitting}
                className="w-4 h-4 rounded border-gray-300 accent-[#4F3480] text-[#482C7A] focus:ring-[#482C7A] cursor-pointer"
              />
              <span className="text-xs font-medium text-[#17130F]">
                Remember me
              </span>
            </label>

            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#4F3480] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-[48px] mt-2 rounded-[10px] bg-[#4F3480] hover:bg-[#3b2366] active:scale-[0.99] text-white text-sm font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>

      {/* Bottom Security Badge */}
      <div className="flex items-center gap-2 text-xs text-[#77716B] mt-10">
        <span className="w-1.5 h-1.5 rounded-full bg-[#4F3480]" />
        <span>Secure admin access</span>
      </div>
    </section>
  );
};

export default LoginForm;