import { redirect } from "next/navigation";
import { auth } from "~/server/auth";
import { headers } from "next/headers";
import { type User } from "next-auth";
import { prisma } from "~/server/db";

export const SIGN_IN_PAGE_PATH = "/sign-in";

async function getSignInRedirectURL() {
  const currentPath = (await headers()).get("x-invoke-path") ?? "/";
  return `${SIGN_IN_PAGE_PATH}?next=${encodeURIComponent(currentPath)}`;
}

export async function serversideAuthRequired() {
  const session = await auth();
  if (!session?.user) {
    const redirUrl = await getSignInRedirectURL();
    redirect(redirUrl);
  }
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.user.id },
  });
  const isContactInfoSet =
    user.name ??
    user.business_website ??
    user.cim_cover_email ??
    user.office_address ??
    user.office_city ??
    user.office_state ??
    user.office_zip ??
    user.phone_number;
  if (!isContactInfoSet) {
    const heads = await headers();
    const currentPath = heads.get("x-current-path");
    if (currentPath !== "/contact-info") {
      redirect("/contact-info");
    }
  }
  return { ...session, user: session.user };
}

export function isUserAdmin(user: User | null | undefined): user is User {
  const ADMIN_ACCESS_EMAIL_ADDRESSES = [
    "chong@dealspect.com",
    "danesh@dealspect.com",
    "aidan@dealspect.com",
  ];
  if (
    user?.email == null ||
    !ADMIN_ACCESS_EMAIL_ADDRESSES.includes(user.email)
  ) {
    return false;
  }
  return true;
}

export async function serversideAdminRequired() {
  const session = await auth();
  if (!isUserAdmin(session?.user)) {
    redirect("/404");
  }

  return { ...session, user: session.user };
}
