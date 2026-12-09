"use client";
import { ReactNode } from "react";

import { Toaster } from "sonner";
import { SettingModalProvider } from "./modal-setting";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export const queryClient = new QueryClient();

export default function ProviderWrapper({ children }: { children: ReactNode }) {
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <Toaster />

        <SettingModalProvider>{children}</SettingModalProvider>
      </QueryClientProvider>
    </>
  );
}
