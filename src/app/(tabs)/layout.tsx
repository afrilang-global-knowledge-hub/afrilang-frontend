"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
import ModalImport from "@/components/dynamicimports/ModalImport";

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/home";
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const isAuthRoute = pathname === "/auth" || pathname.startsWith("/auth/");

  if (isAuthRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen w-full bg-[#F8F7FA]">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1">{children}</main>
      </div>
      <ModalImport />
    </div>
  );
}
