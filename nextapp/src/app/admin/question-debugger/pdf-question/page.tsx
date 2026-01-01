import { serversideAdminRequired } from "~/server/auth/util";
import PDFQuestionPageClientside from "./page-clientside";
import { Suspense } from "react";

export default async function PDFQuestionPage() {
  await serversideAdminRequired();
  return (
    <Suspense>
      <PDFQuestionPageClientside />
    </Suspense>
  );
}
