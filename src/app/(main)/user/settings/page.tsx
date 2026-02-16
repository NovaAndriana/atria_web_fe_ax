import UserSettingsIndex from "@/components/pages/user/settings/UserSettingsIndex";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";

/**
 * @summary
 * Any page containing highly sensitive or critical data should always
 * be protected by server-side guard checks to ensure robust security.
 * For this reason, server-side rendering (SSR) is the recommended approach
 * for delivering such pages, as it enhances protection by validating access
 * and permissions before rendering the content.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "User Settings - Atria Furniture",
};

export default async function UserSettingsPage() {
  await requireAuth();

  return <UserSettingsIndex />;
}
