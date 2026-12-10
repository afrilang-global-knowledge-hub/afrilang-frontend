"use client";

import React, { Suspense } from "react";
import LeftBanner from "@/components/auth/LeftBanner";
import LoginForm from "@/components/auth/LoginForm";

const AdminLoginPage: React.FC = () => {
  return (
    <main className="flex min-h-screen w-full flex-col bg-white lg:flex-row">
      <LeftBanner />

      <Suspense
        fallback={
          <div className="flex min-h-screen w-full items-center justify-center bg-white text-xs text-[#77716B] lg:w-1/2">
            Loading...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </main>
  );
};

export default AdminLoginPage;
