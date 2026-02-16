import CheckoutLayout from "@/layouts/CheckoutLayout";

export const dynamic = "force-dynamic";

export default async function CheckoutGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CheckoutLayout>{children}</CheckoutLayout>;
}
