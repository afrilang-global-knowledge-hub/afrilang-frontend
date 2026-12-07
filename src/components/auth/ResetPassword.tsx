"use client";

import React from "react";
import LeftBanner from "@/components/auth/LeftBanner";
import ResetPasswordForm from "./ResetPasswordForm";

const ResetPasswordPage: React.FC = () => {
  return (
    <main className="flex min-h-screen w-full flex-col bg-white lg:flex-row">
      <LeftBanner />

      <ResetPasswordForm />
    </main>
  );
};

export default ResetPasswordPage;
