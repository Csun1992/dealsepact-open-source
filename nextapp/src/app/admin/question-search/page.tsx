import { Suspense } from "react";

import { serversideAdminRequired } from "~/server/auth/util";
import QuestionSearchPage from "./page-clientside";

export default async function Page() {
  await serversideAdminRequired();
  return (
    <Suspense>
      <QuestionSearchPage />
    </Suspense>
  );
}
