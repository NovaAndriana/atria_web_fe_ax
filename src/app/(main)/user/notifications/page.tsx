import NotificationsIndex from "@/components/pages/user/notifications/NotificationsIndex";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Notifications - Atria Furniture",
};

export default async function NoficationsPage() {
  await requireAuth();

  return <NotificationsIndex />;
}
