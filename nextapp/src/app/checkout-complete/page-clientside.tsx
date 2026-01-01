"use client";

import React from "react";
import Button from "../_clientside/components/design-system/button";
import { APP_HEADER_HEIGHT } from "../_clientside/components/app-header";
import Logger from "../_clientside/utils/logger";
import { trpcClient } from "~/trpc/react";
import { useRouter } from "next/navigation";

export default function CheckoutCompletePageClientside({
  isSuccess,
}: {
  isSuccess: boolean;
}) {
  const router = useRouter();
  return (
    <main
      className="flex flex-col items-center justify-center px-4"
      style={{ minHeight: `calc(100vh - ${APP_HEADER_HEIGHT}px)` }}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col items-center justify-center border-l-2 border-r-2 bg-white p-6 text-center shadow-sm"
        style={{ minHeight: `calc(100vh - ${APP_HEADER_HEIGHT}px)` }}
      >
        {isSuccess ? (
          <>
            <div className="text-4xl">🎉</div>
            <h1 className="mt-4 text-2xl font-bold">Payment Successful!</h1>
            <p className="mt-2 text-gray-600">
              Thank you for your purchase. You can now create your Deal.
            </p>
            <Button className="mt-24" href={`/?modal=add-project`}>
              Create My Deal
            </Button>
          </>
        ) : (
          <>
            <div className="text-4xl">❌</div>
            <h1 className="mt-4 text-2xl font-bold">
              Payment Canceled or Failed
            </h1>
            <p className="mt-2 text-gray-600">
              We couldn&apos;t complete your payment.
              <br />
              The Dealspect team has been notified of this issue and is looking
              into it. To avoid double charging, do not reattempt payment until
              a member of our team has contacted you.
            </p>
            <Button
              className="mt-4"
              onClick={async () => {
                const { checkoutUrl } =
                  await trpcClient.payment.getCheckoutLink.mutate();
                if (checkoutUrl == null) {
                  Logger.error("stripe-got-null-checkout-url", {
                    logData: {},
                  });
                  return;
                }
                router.push(checkoutUrl);
              }}
            >
              Try Again
            </Button>
          </>
        )}
      </div>
    </main>
  );
}
