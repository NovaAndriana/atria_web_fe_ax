"use client";

import Link from "next/link";
import {
  Home,
  Crown,
  X,
  LogOut,
  User,
  Wallet,
  Store,
  ReceiptText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LangSwitcher from "../LangSwitcher";
import { signOut, useSession } from "next-auth/react";
import { useUser } from "@/lib/api/user/user-hooks";
import { formatRupiah } from "@/utils/currency";
import { cn } from "@/lib/utils";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TNaviCategoriesResponse } from "@/lib/api/category/category-schema";
import { useTranslations } from "next-intl";
import { useResellerStatus } from "@/lib/api/reseller/use-reseller-status";
// + ambil info reseller & saldo
import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";
import { useReseller } from "@/lib/api/reseller/reseller-hooks";
import { useWalletBalance } from "@/lib/api/reseller/reseller-transaction-hooks";
import { generateCloudfrontUrl } from "@/utils/url";

interface MobileNavMenuContentProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  categories: TNaviCategoriesResponse | undefined;
}

export default function MobileNavMenuContent({
  mobileMenuOpen,
  setMobileMenuOpen,
}: MobileNavMenuContentProps) {
  const { data: session } = useSession();
  const { data: userData } = useUser();
  const t = useTranslations();

  const mobileMenuItems = useMemo(
    () => [
      { title: "Home", href: "/", icon: Home },
      { title: "Membership", href: "/membership", icon: Crown },
    ],
    []
  );

  // ambil uuid dari session
  const userUuid = (session?.user as any)?.uuid as string | undefined;

  // ✅ pakai data dari hook (bukan destructure langsung)
  const { isLoading: isRsLoading, data: rs } = useResellerStatus(userUuid);
  const isReseller = rs?.isReseller ?? false;
  const resellerUuid = rs?.resellerUuid;

  // simpan uuid reseller (opsional)
  useEffect(() => {
    if (isReseller && resellerUuid)
      localStorage.setItem("reseller_uuid", resellerUuid);
    else if (!isReseller) localStorage.removeItem("reseller_uuid");
  }, [isReseller, resellerUuid]);

  const tNav = useTranslations("Pages.userDashboard.navigation");
  const tL = useTranslations("Pages.userDashboard.userSummary");

  // ✅ menu reseller tergantung isReseller
  const resellerMenuItems = useMemo(
    () =>
      !isRsLoading && isReseller
        ? [
            {
              title: tNav("resellerStore"),
              href: "/reseller/catalog",
              icon: Store,
            },
            {
              title: tNav("resellerTransaction"),
              href: "/reseller/transaction",
              icon: ReceiptText,
            },
            {
              title: tNav("resellerBankAccounts"),
              href: "/reseller/bank-accounts",
              icon: Wallet,
            },
          ]
        : [],
    [isReseller, isRsLoading, tNav]
  );

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [mobileMenuOpen]);

  const formatPoints = (points: number) =>
    new Intl.NumberFormat("id-ID").format(points);

  // HAPUS: import/useResellerStatus di file ini kalau masih ada

  // …
  const { data: memberInfo } = useMembershipInfo();
  const { data: resellerData } = useReseller(memberInfo?.mmi_user_uuid ?? "");
  const resellerUUID = resellerData?.uuid;

  const { data: wallet } = useWalletBalance(resellerUUID ?? "");
  const commissionBalance = wallet?.mrw_balance ?? 0;

  // simpan uuid agar halaman lain bisa pakai kalau perlu
  useEffect(() => {
    if (isReseller && resellerUUID)
      localStorage.setItem("reseller_uuid", resellerUUID);
    else localStorage.removeItem("reseller_uuid");
  }, [isReseller, resellerUUID]);

  const getMemberTierColor = (tier: string) => {
    switch (tier?.toLowerCase()) {
      case "platinum":
        return "text-neutral-200 bg-neutral-800";
      case "gold":
        return "text-yellow-200 bg-yellow-800";
      case "silver":
        return "text-gray-200 bg-gray-800";
      default:
        return "text-white/80 bg-neutral-800";
    }
  };

  const gradientTierColor = {
    GOLD: "from-sunshine-700 to-sunshine-800",
    SILVER: "from-gray-700 to-gray-800",
    PLATINUM: "from-neutral-600 to-neutral-700",
  };

  return createPortal(
    <AnimatePresence>
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[999]">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.2, ease: "easeOut" }}
            className="fixed left-0 top-0 h-dvh w-screen bg-white z-50 shadow-xl flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Image
                    src={generateCloudfrontUrl(
                      "/web-assets/images/atria-latest-logo.webp"
                    )}
                    alt=""
                    width={70}
                    height={40}
                    className="object-contain w-[80px] h-[40px]"
                  />
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <X className="size-5 text-gray-900" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col overflow-hidden flex-1">
              {/* User card */}
              {session && userData && (
                <>
                  <div>
                    <Card
                      className={cn(
                        "rounded-none shadow-none text-white border-0 bg-gradient-to-br",
                        gradientTierColor[
                          userData.membershipTier as keyof typeof gradientTierColor
                        ]
                      )}
                    >
                      <CardContent className="p-4 pb-12">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-start gap-4">
                            <Avatar className="size-9 border-2 border-white/20">
                              <AvatarImage
                                src={userData?.profilePicture || ""}
                              />
                              <AvatarFallback className="bg-white/20 text-white text-lg font-semibold">
                                {userData?.name?.charAt(0) || "U"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0 flex flex-col items-start gap-1">
                              <span className="font-medium text-sm block truncate">
                                {userData.name || "User"}
                              </span>
                              <p className="text-white/80 text-sm">
                                {userData?.email}
                              </p>

                              {userData.isMember && (
                                <div
                                  className={cn(
                                    "flex items-center gap-1 px-2 py-1 rounded-sm",
                                    getMemberTierColor(userData.membershipTier)
                                  )}
                                >
                                  <Crown className="h-2.5 w-2.5" />
                                  <span className="text-xs font-semibold">
                                    {userData?.membershipTier.toUpperCase() ===
                                    "GOLD"
                                      ? t("Pages.userDashboard.memberTier.gold")
                                      : userData?.membershipTier.toUpperCase() ===
                                        "SILVER"
                                      ? t(
                                          "Pages.userDashboard.memberTier.silver"
                                        )
                                      : userData?.membershipTier.toUpperCase() ===
                                        "PLATINUM"
                                      ? t(
                                          "Pages.userDashboard.memberTier.platinum"
                                        )
                                      : t(
                                          "Pages.userDashboard.memberTier.nonMember"
                                        )}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <div className="px-6 pb-4">
                      <div className="flex flex-col gap-2 bg-gradient-to-r from-sunshine-600 to-sunshine-700 rounded-sm p-1 -mt-8 h-16">
                        <div className="flex gap-3 bg-white rounded-sm h-full px-4">
                          {/* Saldo Reseller (muncul hanya jika reseller) */}
                          {isReseller && (
                            <div className="flex items-center gap-2 flex-1 flex-col justify-center">
                              <div className="flex flex-col items-center">
                                <p className="font-semibold text-xs">
                                  {formatRupiah(commissionBalance)}
                                </p>
                                <p className="text-xs text-black/80">
                                  {tL("resellerBalance")}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Points (member) */}
                          {userData.isMember && (
                            <div className="flex items-center gap-2 flex-1 flex-col justify-center">
                              <div className="flex flex-col items-center">
                                <p className="font-semibold text-xs">
                                  {formatPoints(userData.points)}
                                </p>
                                <p className="text-xs text-black/80">
                                  {t("Pages.userDashboard.userSummary.points")}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Voucher */}
                          <div className="flex items-center gap-2 flex-1 flex-col justify-center">
                            <div className="flex flex-col items-center">
                              <p className="font-semibold text-xs">
                                {userData.voucherCount || 0}
                              </p>
                              <p className="text-xs text-black/80">
                                {t("Pages.userDashboard.userSummary.vouchers")}
                              </p>
                            </div>
                          </div>

                          {/* Coupon */}
                          <div className="flex items-center gap-2 flex-1 flex-col justify-center">
                            <div className="flex flex-col items-center">
                              <p className="font-semibold text-xs">
                                {userData.couponCount || 0}
                              </p>
                              <p className="text-xs text-black/80">
                                {t("Pages.userDashboard.userSummary.coupons")}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Navigation */}
              <div className="flex-1 py-4 overflow-y-auto">
                <nav className="space-y-2 px-4">
                  {userData && (
                    <Link
                      href="/user/settings"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-4 px-4 py-3 text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-sm transition-colors duration-200"
                    >
                      <User className="w-5 h-5 text-gray-600" />
                      <span className="font-medium text-base">
                        Profile Kamu
                      </span>
                    </Link>
                  )}

                  {/* ✅ gabung menu dasar + reseller (kalau ada) */}
                  {[...mobileMenuItems, ...resellerMenuItems].map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-4 px-4 py-3 text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-sm transition-colors duration-200"
                      >
                        <IconComponent className="w-5 h-5 text-gray-600" />
                        <span className="font-medium text-base">
                          {item.title}
                        </span>
                      </Link>
                    );
                  })}
                </nav>

                {/* Categories ... (tetap) */}
                {/* ... */}
              </div>

              {session && userData && (
                <div className="p-4">
                  <Button
                    variant="ghost"
                    onClick={() => signOut()}
                    className="w-full bg-red-50 h-12 text-red-500"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="text-sm font-medium">Logout</span>
                  </Button>
                </div>
              )}

              <Separator />

              <div className="space-y-4 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Language
                  </span>
                  <LangSwitcher />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
