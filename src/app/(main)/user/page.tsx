import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/actions";

export const dynamic = "force-dynamic";

export default async function UserPage() {
  await requireAuth();
  redirect("/user/settings");
}
