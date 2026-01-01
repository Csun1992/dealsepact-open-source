import { z } from "zod";
import CheckoutCompletePageClientside from "./page-clientside";
import { redirect } from "next/navigation";
import { prisma } from "~/server/db";
import Stripe from "stripe";
import { env } from "~/env";
import Logger from "~/server/utils/logger";
import {
  AdvisoryLockType,
  userToPsqlAdvisoryLockId,
  withPsqlAdvisoryLockTransaction,
} from "~/lib/utils/lock-utils";
import { type User } from "@prisma/client";

const searchParamsSchema = z.object({
  session_id: z.string().nonempty("session_id is required"),
  success: z.preprocess((arg) => {
    if (typeof arg === "boolean") {
      return arg;
    }
    if (typeof arg === "string") {
      if (arg === "1" || arg.toLowerCase() === "true") {
        return true;
      }
      if (arg === "0" || arg.toLowerCase() === "false") {
        return false;
      }
    }
    return arg;
  }, z.boolean()),
});

async function applyCreditsUpdateInLockedTransaction(
  sessionId: string,
  user: User,
) {
  return await withPsqlAdvisoryLockTransaction(
    AdvisoryLockType.USER,
    userToPsqlAdvisoryLockId(user),
    async (tx) => {
      const existingDbSession = await tx.checkoutSession.findUnique({
        where: { stripe_session_id: sessionId },
      });
      if (existingDbSession == null) {
        await tx.checkoutSession.create({
          data: {
            stripe_session_id: sessionId,
            user_id: user.id,
            credited: true,
          },
        });
      } else {
        if (existingDbSession.credited) {
          return true;
        } else {
          await tx.checkoutSession.update({
            where: { id: existingDbSession.id },
            data: {
              credited: true,
            },
          });
        }
      }
      await tx.user.update({
        where: { id: user.id },
        data: { credits: { increment: 1 } },
      });
      return true;
    },
  );
}

async function applyCredits(sessionId: string): Promise<boolean> {
  const stripe = new Stripe(env.STRIPE_SECRET_KEY);
  const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
  const userId = stripeSession.metadata?.userId ?? null;
  if (stripeSession.payment_status !== "paid") {
    Logger.error("payment-checkout-complete-failed-not-paid", {
      data: {
        sessionId,
        userId,
        metadata: stripeSession.metadata,
        payment_status: stripeSession.payment_status,
      },
    });
    return false;
  }
  if (userId == null) {
    Logger.error("payment-checkout-complete-failed-no-user-id", {
      data: {
        sessionId,
        userId,
        metadata: stripeSession.metadata,
        payment_status: stripeSession.payment_status,
      },
    });
    return false;
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user == null) {
    Logger.error("payment-checkout-complete-failed-no-user", {
      data: {
        sessionId,
        userId,
        metadata: stripeSession.metadata,
        payment_status: stripeSession.payment_status,
      },
    });
    return false;
  }

  let creditsApplied = false;
  try {
    creditsApplied = await applyCreditsUpdateInLockedTransaction(
      sessionId,
      user,
    );
  } catch (error) {
    Logger.error("payment-checkout-complete-failed-exception-in-transaction", {
      error,
      data: {
        sessionId,
        userId,
        metadata: stripeSession.metadata,
        payment_status: stripeSession.payment_status,
      },
    });
  }
  if (creditsApplied) {
    Logger.event("payment-checkout-applied-payment", {
      sessionId,
      userId,
      metadata: stripeSession.metadata,
    });
  }
  return creditsApplied;
}

export default async function CheckoutCompletePage(props: {
  searchParams: Promise<unknown>;
}) {
  const searchParams = searchParamsSchema.parse(await props.searchParams);
  const { success, session_id } = searchParams;

  let successfullyAppliedPayment = false;
  if (success) {
    successfullyAppliedPayment = await applyCredits(session_id);
  }

  if (successfullyAppliedPayment) {
    redirect(`${env.NEXTAUTH_URL}/?action=new_project`);
  }

  return (
    <CheckoutCompletePageClientside isSuccess={successfullyAppliedPayment} />
  );
}
