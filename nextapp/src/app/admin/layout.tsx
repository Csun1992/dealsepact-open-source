import "~/styles/globals.css";

import { type Metadata } from "next";
import { serversideAdminRequired } from "~/server/auth/util";

export const metadata: Metadata = {
  title: "CIM Editor",
  description: "Create high quality, data backed CIMs in hours instead of days",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default async function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await serversideAdminRequired();
  return (
    <div className="relative flex-1">
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}
