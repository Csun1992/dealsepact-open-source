import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../../trpc";
import { env } from "~/env";
import Stripe from "stripe";

export const paymentRouter = createTRPCRouter({
  getCheckoutLink: protectedProcedure
    .input(z.void())
    .mutation(async ({ ctx }) => {
      const stripe = new Stripe(env.STRIPE_SECRET_KEY);
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: "Create CIM - 80% Discount Pricing",
              },
              unit_amount: 10000, // $100 USD in cents
            },
            quantity: 1,
          },
        ],
        metadata: { userId: ctx.session.user.id },
        success_url: `${env.NEXTAUTH_URL}/checkout-complete?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${env.NEXTAUTH_URL}/checkout-complete?success=false`,
      });

      return { checkoutUrl: session.url };
    }),
  getUserCredits: protectedProcedure.input(z.void()).query(async ({ ctx }) => {
    return ctx.session.user.credits;
  }),
});

export type PaymentRouter = typeof paymentRouter;
