import { Suspense } from "react";

import { headers } from "next/headers";
import SignInPage from "./page-clientside";
import { auth } from "~/server/auth";
import { redirect } from "next/navigation";

export default async function Page() {
  const [session, heads] = await Promise.all([auth(), headers()]);
  if (session?.user != null) {
    const redirectTo = heads.get("x-login-redirect") ?? "/";
    redirect(redirectTo);
  }
  return (
    <Suspense>
      <SignInPage />
    </Suspense>
  );
}
