"use client";
import { Button } from "@/components/ui/button";
import { generateCloudfrontUrl } from "@/utils/url";
import { Home, RotateCcw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Error() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute top-0 left-0 w-full h-full"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-4">
        <div className="text-center max-w-md mx-auto">
          {/* Error Code */}
          <div className="mb-8">
            <div className="text-8xl md:text-9xl font-semibold text-slate-300 leading-none select-none">
              500
            </div>
            <div className="w-24 h-1 bg-sunshine-600 mx-auto mt-4 rounded-full"></div>
          </div>

          {/* Error Message */}
          <div className="space-y-4 mb-12">
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-800 tracking-tight">
              Oops, Ada Masalah!
            </h1>
            <p className="text-slate-600 leading-relaxed max-w-sm mx-auto">
              Server kami sedang mengalami kendala. Yuk, coba kembali ke jalur
              yang benar!
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
            <Button
              variant="default_2"
              onClick={() => {
                window.location.reload();
              }}
              className="w-auto sm:w-auto bg-sunshine text-black font-medium px-8 py-3 rounded-sm shadow-none hover:shadow-sm transition-all duration-200 transform hover:-translate-y-0.5"
            >
              <RotateCcw />
              Coba Lagi
            </Button>

            <Link href="/">
              <Button
                variant="outline"
                className="w-full sm:w-auto border-slate-300 text-slate-700 hover:bg-slate-50 px-8 py-3 rounded-sm transition-all duration-200"
              >
                <Home />
                Kembali ke halaman utama
              </Button>
            </Link>
          </div>

          {/* Help Text */}
          <div className="mt-12 pt-8 border-t border-slate-200 flex flex-col items-center gap-3">
            <p className="text-sm text-slate-500">
              Butuh bantuan? Hubungi Tim Support kami!
            </p>
            <div>
              <Image
                src={generateCloudfrontUrl("/web-assets/images/atria-logo.png")}
                alt="Atria CMS Logo"
                width={50}
                height={40}
                className="object-contain drop-shadow-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-blue-100 to-transparent rounded-full -translate-x-32 translate-y-32 opacity-50"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-indigo-100 to-transparent rounded-full translate-x-48 -translate-y-48 opacity-30"></div>
    </div>
  );
}
