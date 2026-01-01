import { PrismaAdapter } from "@auth/prisma-adapter";
import { type DefaultSession, type NextAuthConfig } from "next-auth";

import { prisma } from "~/server/db";
import { env } from "~/env";
import SendGrid from "next-auth/providers/sendgrid";
import { generateSignInMagicLinkEmailContent } from "~/server/utils/email/templates/sign-in-email";
import { type User } from "@prisma/client";

/**
 * Module augmentation for `next-auth` types. Allows us to add custom properties to the `session`
 * object and keep type safety.
 *
 * @see https://next-auth.js.org/getting-started/typescript#module-augmentation
 */
declare module "next-auth" {
  interface Session extends DefaultSession {
    user: User & DefaultSession["user"];
  }

  // interface User {
  //   // ...other properties
  //   // role: UserRole;
  // }
}

/**
 * Options for NextAuth.js used to configure adapters, providers, callbacks, etc.
 *
 * @see https://next-auth.js.org/configuration/options
 */
const MAGIC_LINK_EXPIRY_TIME_SECONDS = 60 * 60;
export const authConfig = {
  trustHost: true,
  providers: [
    /**
     * ...add providers here.
     * @see https://next-auth.js.org/providers/github
     */
    SendGrid({
      apiKey: env.SENDGRID_API_KEY,
      from: "noreply@dealspect.com",
      maxAge: MAGIC_LINK_EXPIRY_TIME_SECONDS,
      async sendVerificationRequest(params) {
        const { identifier: to, provider, url } = params;
        const { host } = new URL(url);
        const content = generateSignInMagicLinkEmailContent(url);
        const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${provider.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: to }] }],
            from: { email: provider.from },
            subject: `Sign in to ${host}`,
            content: [
              {
                type: "text/plain",
                value: content.plaintext,
              },
              { type: "text/html", value: content.html },
            ],
          }),
        });
        // REVIEW: Clean up error handling
        if (!res.ok) throw new Error("Sendgrid error: " + (await res.text()));
      },
    }),
  ],
  adapter: PrismaAdapter(prisma),
  callbacks: {
    session: ({ session, user }) => ({
      ...session,
      user: {
        ...session.user,
        id: user.id,
      },
    }),
    async signIn({ account }) {
      const signInEmail = account?.providerAccountId;
      if (signInEmail == null) {
        throw new Error("Unauthorized");
      }
      return true;
    },
  },
  pages: {
    error: "/sign-in",
  },
} satisfies NextAuthConfig;
