"use client";

import type { ReactNode } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";

import { AuthProvider } from "@/components/layout/auth-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthProvider>
        <NextTopLoader color="hsl(var(--primary))" showSpinner={false} />
        {children}
        <Toaster position="top-center" richColors />
      </AuthProvider>
    </NextThemesProvider>
  );
}

