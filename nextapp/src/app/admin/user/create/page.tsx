import { prisma } from "~/server/db";
import AdminPageContent from "../../AdminPageContent";
import { redirect } from "next/navigation";
import Button from "~/app/_clientside/components/design-system/button";
import TextInput from "~/app/_clientside/components/design-system/text-input";

export default function AdminCreateUserPage() {
  async function createUser(formData: FormData): Promise<void> {
    "use server";
    const email = formData.get("email");

    if (typeof email !== "string" || !email) {
      throw new Error("Invalid email");
    }

    await prisma.user.create({
      data: { email },
    });

    redirect("/admin/user");
  }

  return (
    <AdminPageContent>
      <div className="flex flex-col items-center justify-center gap-4 py-12">
        <h1 className="text-3xl">Create User</h1>
        <form action={createUser}>
          <TextInput
            name="email"
            type="email"
            placeholder="Email"
            required
            className="mb-4"
          />
          <Button type="submit">Create User</Button>
        </form>
      </div>
    </AdminPageContent>
  );
}
