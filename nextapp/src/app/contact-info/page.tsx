import { serversideAuthRequired } from "~/server/auth/util";
import { prisma } from "~/server/db";
import { Suspense } from "react";
import ContactInfoGatheringPage from "./page-clientside";

export default async function ContactInfoPage() {
  const session = await serversideAuthRequired();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.user.id },
  });
  return (
    <Suspense>
      <ContactInfoGatheringPage existingUser={user} />
    </Suspense>
  );
}
