import LanguageSwitcher from "@/components/partials/navbar/LanguageSwitcher";
import { generateCloudfrontUrl } from "@/utils/url";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";

export default async function Navbar() {
  const tl = await getTranslations();
  return (
    <nav className="w-full h-16 flex justify-center px-5 md:px-12 bg-sunshine">
      <div className="w-full max-w-5xl flex h-full items-center justify-between">
        <Link href={"/"} className="relative">
          <Image
            src={generateCloudfrontUrl(
              "/web-assets/images/atria-latest-logo.webp"
            )}
            alt=""
            width={120}
            height={60}
            className="object-contain w-[80px] h-[40px] md:w-[130px] md:h-[60px]"
          />
        </Link>
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <p className="text-sm md:text-xl font-medium md:ml-4">
            {tl("Pages.login.title")}
          </p>
        </div>
      </div>
    </nav>
  );
}
