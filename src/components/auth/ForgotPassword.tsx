"use client";

import React from "react";
import LeftBanner from "@/components/auth/LeftBanner";

import ForgotPasswordForm from "./ForgotPasswordForm";

const AdminForgotPasswordPage: React.FC = () => {
  return (
    <main className="flex min-h-screen w-full flex-col bg-white lg:flex-row">
      <LeftBanner />

      <ForgotPasswordForm />
    </main>
  );
};

export default AdminForgotPasswordPage;
