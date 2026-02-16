import Footer from "@/components/partials/Footer";
import Navbar from "@/components/partials/navbar/Navbar";
import { PropsWithChildren } from "react";

export default function MainLayout({ children }: PropsWithChildren) {
  return (
    <>
      <Navbar />
      <div className="w-full flex flex-col pt-[var(--navbar-height)]">
        {children}
      </div>
      <Footer />
    </>
  );
}
