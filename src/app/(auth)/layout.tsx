import Navbar from "@/components/pages/login/Navbar";
import Footer from "@/components/partials/Footer";
import { PropsWithChildren } from "react";

export default function AuthLayout({ children }: PropsWithChildren) {
  return (
    <div>
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}
