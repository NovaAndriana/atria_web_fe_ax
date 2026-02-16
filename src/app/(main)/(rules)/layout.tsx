import { PropsWithChildren } from "react";
import Link from "next/link";
import { FileText, Book, Shield, Send, Mail } from "lucide-react";

const navigation = [
  {
    name: "Syarat dan Ketentuan",
    href: "/syarat-dan-ketentuan",
    icon: FileText,
  },
  { name: "Ketentuan Umum", href: "/ketentuan-umum", icon: Book },
  { name: "Kebijakan Privasi", href: "/kebijakan-privasi", icon: Shield },
  {
    name: "Kebijakan Pengiriman",
    href: "/kebijakan-pengiriman",
    icon: Send,
  },
  { name: "Contact Form", href: "/contact-form", icon: Mail },
];

export default function OtherLayout({ children }: PropsWithChildren) {
  return (
    <div className="w-full min-h-screen bg-white">
      <div className="flex flex-col md:flex-row max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
        <aside className="w-full md:w-64 mb-8 md:mb-0 md:mr-8 flex-shrink-0">
          <nav className="space-y-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="group flex items-center px-3 py-2 text-base rounded-sm text-gray-700 hover:underline hover:text-gray-900"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="flex-1 bg-white p-5 md:p-12 rounded-sm border">
          {children}
        </main>
      </div>
    </div>
  );
}
