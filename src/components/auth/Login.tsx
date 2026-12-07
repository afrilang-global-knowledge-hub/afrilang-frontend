"use client";

import React from "react";
import LeftBanner from "@/components/auth/LeftBanner";
import LoginForm from "@/components/auth/LoginForm";

const AdminLoginPage: React.FC = () => {
  return (
    <main className="min-h-screen w-full bg-white flex flex-col lg:flex-row">
   
      <LeftBanner />

     
      <LoginForm />
    </main>
  );
};

export default AdminLoginPage;