import "~/styles/globals.css";

import { GeistSans } from "geist/font/sans";
import { type Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import { TRPCReactProvider } from "~/trpc/react";
import AppHeader from "./_clientside/components/app-header";
import { headers } from "next/headers";

export const metadata: Metadata = {
  title: "CIM Editor",
  description: "Create high quality, data backed CIMs in hours instead of days",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const heads = await headers();
  const currentPath = heads.get("x-current-path");
  const showHeader = currentPath !== "/sign-in";
  return (
    <html lang="en" className={`${GeistSans.variable}`}>
      <body className="min-h-screen">
        <SessionProvider>
          <TRPCReactProvider>
            {showHeader && <AppHeader />}
            {children}
          </TRPCReactProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
