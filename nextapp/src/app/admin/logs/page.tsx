import { serversideAdminRequired } from "~/server/auth/util";
import AdminLogsPageClientside from "./page-clientside";

export default async function CotDebuggerPage() {
  await serversideAdminRequired();
  return <AdminLogsPageClientside />;
}
