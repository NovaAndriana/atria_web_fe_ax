import MainLayout from "@/layouts/MainLayout";
import { PropsWithChildren } from "react";

export default function AppLayout({ children }: PropsWithChildren) {
  return <MainLayout>{children}</MainLayout>;
}
