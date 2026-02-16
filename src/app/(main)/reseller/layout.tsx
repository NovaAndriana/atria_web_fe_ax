import { PropsWithChildren } from "react";

export const dynamic = "force-dynamic";

export default async function ResellerLayout({ children }: PropsWithChildren) {
  return <div>{children}</div>;
}
