"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import Image from "next/image";

import Logger from "~/app/_clientside/utils/logger";
import Spinner from "~/app/_clientside/components/design-system/spinner";
import { TextInputSection } from "~/app/_clientside/components/design-system/text-input";
import Button from "~/app/_clientside/components/design-system/button";

function isValidEmail(maybeEmail: string) {
  return maybeEmail.length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(maybeEmail);
}

type SendStateType = "unsent" | "sending" | "fail" | "success";
function SendState({ state, email }: { state: SendStateType; email: string }) {
  if (state === "unsent") {
    return null;
  }

  const message = {
    sending: "",
    fail: `Failed to send login link to ${email}`,
    success: `Sent login link to ${email}. Click the link in your email to login.`,
  }[state];

  let statusState: StatusBoxType = "default";
  switch (state) {
    case "sending":
      statusState = "loading";
      break;
    case "success":
      statusState = "success";
      break;
    case "fail":
      statusState = "error";
      break;
    default:
      statusState = "default";
      break;
  }

  return <StatusBox state={statusState}>{message}</StatusBox>;
}
type StatusBoxType = "error" | "success" | "loading" | "default";
export function StatusBox({
  state,
  children,
}: {
  state: StatusBoxType;
  children: React.ReactNode;
}) {
  let borderColor: string, textColor: string;
  if (state === "success") {
    borderColor = "border-[#279d30]";
    textColor = "text-[#19671f] font-medium";
  } else if (state === "error") {
    borderColor = "border-[#A21232]";
    textColor = "text-[#A21232]";
  } else {
    // loading
    borderColor = "";
    textColor = "";
  }
  return (
    <div
      className={`items-center justify-center rounded-md border-2 px-2 py-4 font-medium ${borderColor} ${textColor}`}
    >
      {state === "loading" && (
        <div>
          <Spinner />
        </div>
      )}
      {children}
    </div>
  );
}

function RedirectorInternal() {
  const session = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("next") ?? "/";
  if (session.status === "authenticated") {
    console.log("redirector redirecting");
    router.replace(redirectTo);
  }
  return null;
}

function Redirector() {
  return (
    <Suspense>
      <RedirectorInternal />
    </Suspense>
  );
}

function UrlError({ errorUrlParam }: { errorUrlParam: string }) {
  return (
    <StatusBox state="error">
      {errorUrlParam == "Verification"
        ? "That email link has expired. Enter your email to get a new one."
        : "Failed to login."}
    </StatusBox>
  );
}

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const searchParams = useSearchParams();
  const [sendState, setSendState] = useState<SendStateType>("unsent");
  const errorUrlParam = searchParams.get("error");
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#fdfdfd] py-12 text-black">
      <Redirector />
      {errorUrlParam != null && (
        <div className="w-[28rem] pb-4">
          <UrlError errorUrlParam={errorUrlParam} />
        </div>
      )}
      <div className="flex w-[28rem] flex-col gap-8 rounded-lg border bg-white px-8 py-12 shadow-lg">
        <div className="flex w-full flex-col items-center py-4">
          <Image
            src="/static/image/logo.svg"
            alt="Dealspect Logo"
            width={240}
            height={60}
          />
        </div>
        <h1 className="text-2xl font-bold">Login to Dealspect</h1>
        <TextInputSection
          label="Email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(ev) => {
            setEmail(ev.currentTarget.value);
            setSendState("unsent");
          }}
        />
        <Button
          variant={!isValidEmail(email) ? "disabled" : "default"}
          onClick={async () => {
            setSendState("sending");
            Logger.event("email-magic-link-send-attempt", {
              logData: { email },
            });
            const params = new URLSearchParams(window.location.search);
            const redirectTo = params.get("next") ?? "/";
            const res = await signIn("sendgrid", {
              email,
              redirect: false,
              redirectTo,
            });
            console.log(res);
            if (res?.ok === true && res?.error == null) {
              Logger.event("email-magic-link-send-success", {
                logData: { email },
              });
              setSendState("success");
            } else {
              setSendState("fail");
              Logger.error("email-magic-link-send-failure", {
                error: res?.error,
                logData: { email, resError: res?.error },
              });
            }
          }}
        >
          Send Login Link
        </Button>
        <SendState state={sendState} email={email} />
      </div>
    </main>
  );
}
