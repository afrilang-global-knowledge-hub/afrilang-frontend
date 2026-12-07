"use client";

import React from "react";
import LeftBanner from "@/components/auth/LeftBanner";

import ForgotPasswordForm from "./ForgotPasswordForm";

const AdminForgotPasswordPage: React.FC = () => {
  return (
    <main className="min-h-screen w-full bg-white flex flex-col lg:flex-row">
   
      <LeftBanner />

     
      <ForgotPasswordForm />
    </main>
  );
};

export default AdminForgotPasswordPage;