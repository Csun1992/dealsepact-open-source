import { serversideAdminRequired } from "~/server/auth/util";
import ExcelQuestionPageClientside from "./page-clientside";
import { Suspense } from "react";

export default async function ExcelQuestionPage() {
  await serversideAdminRequired();
  return (
    <Suspense>
      <ExcelQuestionPageClientside />
    </Suspense>
  );
}
