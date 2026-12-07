"use client";

import React from "react";
import LeftBanner from "@/components/auth/LeftBanner";
import LoginForm from "@/components/auth/LoginForm";

const AdminLoginPage: React.FC = () => {
  return (
    <main className="flex min-h-screen w-full flex-col bg-white lg:flex-row">
      <LeftBanner />

      <LoginForm />
    </main>
  );
};

export default AdminLoginPage;
