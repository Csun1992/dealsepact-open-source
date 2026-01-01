import Link from "next/link";
import { serversideAdminRequired } from "~/server/auth/util";
import { prisma } from "~/server/db";
import AdminPageContent from "../AdminPageContent";
import Button from "~/app/_clientside/components/design-system/button";

export default async function AdminUsersPage() {
  await serversideAdminRequired();
  const users = await prisma.user.findMany();

  return (
    <AdminPageContent>
      <div className="flex w-full flex-col items-end justify-end border-b-4 px-12 py-4">
        <Button href="/admin/user/create">Create User</Button>
      </div>
      {users.map((u) => (
        <Link
          key={u.id}
          className="flex flex-row justify-between border-b-2 px-12 py-4"
          href={`/admin/user/${u.id}`}
        >
          <div>
            <div>{u.id}</div>
            <div>{u.name}</div>
            <div>{u.email}</div>
          </div>
          <div>{u.credits} credits</div>
        </Link>
      ))}
    </AdminPageContent>
  );
}
