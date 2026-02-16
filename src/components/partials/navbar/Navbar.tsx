"use client";

import Image from "next/image";
import Link from "next/link";
import LoginUserButton from "./LoginUserButton";
import { useState } from "react";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { createPortal } from "react-dom";
import CartButton from "./CartButton";
import { AnimatePresence, motion } from "motion/react";
import StoreSelectAndProductSearch from "./StoreSelectAndProductSearch/StoreSelectAndProductSearch";
import CategoriesTabs from "./CategoriesTabs";
import LangSwitcher from "./LangSwitcher";
import MobileNavMenu from "./MobileNavMenu/MobileNavMenu";
import StoreSelectorMobile from "./StoreSelectorMobile";
import { useQuery } from "@tanstack/react-query";
import { getAllNaviCategory } from "@/lib/api/category/category-api";
import { cn } from "@/lib/utils";
import MobileLoginUserButton from "./MobileLoginUserButton";
import CartButtonMobile from "./CartButtonMobile";
import dynamic from "next/dynamic";
import { generateCloudfrontUrl } from "@/utils/url";
import { Skeleton } from "@/components/ui/skeleton";

const LazyMobileProductSearch = dynamic(() => import("./MobileProductSearch"), {
  ssr: false,
});

const LazyNotificationButton = dynamic(() => import("./NotificationButton"), {
  ssr: false,
  loading: () => <Skeleton className="size-8 rounded-sm bg-gray-300" />,
});

const IS_MAINTENANCE = false;
export default function Navbar() {
  const isMounted = useIsMounted();

  const { data: navbarCategories } = useQuery({
    queryKey: ["navbar-categories"],
    queryFn: () => getAllNaviCategory(),
  });

  const [hoveredButton, setHoveredButton] = useState<string | boolean | null>(
    null
  );

  const handleHover = (buttonId: string, isHovered: boolean) => {
    if (isHovered) {
      setHoveredButton(buttonId);
    } else {
      setHoveredButton((current) => (current === buttonId ? null : current));
    }
  };

  const isNavMenuHovered = hoveredButton !== null;

  return (
    <div className="fixed top-0 left-0 w-screen z-50">
      <nav className="flex flex-col justify-center w-full">
        {IS_MAINTENANCE && (
          <div className="w-full bg-gray-950 flex items-center justify-center py-2 px-4">
            <p className="text-white text-sm font-medium">
              PERHATIAN: Atria akan melakukan maintenance website dari pukul
              22:00 malam hingga 04:00 pagi. Mohon segera selesaikan transaksi
              anda 5 menit sebelum jam 22:00{" "}
            </p>
          </div>
        )}
        <div className="flex justify-center py-2.5 items-center bg-white lg:bg-sunshine px-5 md:px-10">
          <div className="w-full max-w-7xl flex items-center justify-between">
            <div className="w-full">
              <div className="w-full flex items-center justify-center relative z-50">
                <Link href={"/"} className="relative">
                  <Image
                    src="/assets/icons/Logo_ATRIA_2025-removebg.png"
                    alt=""
                    width={120}
                    height={60}
                    className="object-contain w-[80px] h-[40px] md:w-[100px] md:h-[50px]"
                  />
                </Link>
                <div className="flex-1 flex items-center pl-5">
                  <div className="flex-1 hidden lg:flex items-center">
                    <StoreSelectAndProductSearch
                      setNavMenuHovered={(s) =>
                        handleHover("product-search", s)
                      }
                    />
                  </div>
                </div>
                <div className="ml-8 font-medium items-center flex gap-2">
                  <div className="flex md:hidden">
                    <LazyMobileProductSearch />
                  </div>
                  <div className="flex items-center gap-1">
                    <LazyNotificationButton
                      setNavMenuHovered={(s) => handleHover("notification", s)}
                    />

                    <div className="flex lg:hidden">
                      <CartButtonMobile />
                    </div>
                    <div className="hidden lg:block">
                      <CartButton
                        setNavMenuHovered={(s) => handleHover("cart", s)}
                      />
                    </div>
                    <div className="h-6 w-[1px] bg-gray-950/50 shrink-0 ml-2 mr-1 hidden lg:block"></div>
                  </div>

                  <div className="hidden lg:flex">
                    <LoginUserButton
                      setNavMenuHovered={(s) => handleHover("user", s)}
                    />
                  </div>

                  <div className="flex lg:hidden">
                    <MobileLoginUserButton />
                  </div>

                  {/* Mobile Nav menu */}
                  <div className="flex lg:hidden">
                    <MobileNavMenu categories={navbarCategories} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "flex justify-center w-full bg-white border-b px-5 md:px-10 transition-opacity duration-300",
            navbarCategories && navbarCategories.length > 0
              ? "opacity-100"
              : "opacity-0"
          )}
        >
          <div className="w-full max-w-7xl hidden lg:flex justify-between items-center  py-1.5">
            <div>
              <CategoriesTabs categories={navbarCategories ?? []} />
            </div>
            <div>
              <LangSwitcher />
            </div>
          </div>
        </div>

        {/* Mobile Store Selector - appears under navbar on mobile */}
        <StoreSelectorMobile />
      </nav>

      {isMounted && <FadeOverlay isVisible={isNavMenuHovered} />}
    </div>
  );
}

const FadeOverlay = ({ isVisible }: { isVisible: boolean }) => {
  return createPortal(
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          exit={{
            opacity: 0,
          }}
          transition={{
            duration: 0.15,
          }}
          className="w-full fixed bottom-0 left-0 bg-black/20 z-40 h-screen"
        ></motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
