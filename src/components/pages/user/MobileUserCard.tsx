"use client";

import { cn } from "@/lib/utils";
import { signOut, useSession } from "next-auth/react";
import { useUser } from "@/lib/api/user/user-hooks";
import {
  BadgePercent,
  Bell,
  CreditCard,
  Crown,
  Heart,
  LogOut,
  MapPin,
  Package,
  Settings,
  TicketPercent,
} from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah } from "@/utils/currency";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation"; // ✅ tambahkan
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MembershipCard } from "@/components/pages/membership/MembershipCard";
import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";

export default function MobileUserCard() {
  const { status } = useSession();
  const { data: userData, isLoading: isLoadingUser } = useUser();
  const tl = useTranslations();
  const router = useRouter(); // ✅ router instance
  const { data: memberInfo, isLoading: isLoadingMembership } = useMembershipInfo();

  const gradientTierColor = {
    GOLD: "from-sunshine-700 to-sunshine-800",
    SILVER: "from-gray-700 to-gray-800",
    PLATINUM: "from-neutral-600 to-neutral-700",
  };

  const handleLogout = () => signOut({ callbackUrl: "/" });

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

  if (status === "loading" || isLoadingUser) {
    return (
      <div className="w-full h-32 bg-gradient-to-br flex flex-col items-start px-6">
        <div className="flex items-center justify-between mb-3 pt-6 text-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black/20 rounded-full flex items-center justify-center">
              <Skeleton className="w-8 h-8" />
            </div>
            <div className="flex-1 min-w-0 flex flex-col items-start">
              <Skeleton className="w-24 h-4" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        className={cn(
          "w-full bg-gradient-to-br flex flex-col items-start px-6",
          userData?.membershipTier
            ? gradientTierColor[
                userData?.membershipTier as keyof typeof gradientTierColor
              ]
            : "from-gray-700 to-gray-800"
        )}
      >
        <div className="flex items-center justify-between mb-3 pt-6 text-white pb-11 w-full">
          <div className="flex items-start justify-between w-full gap-4">
            <Avatar className="size-9 border-2 border-white/20">
              <AvatarImage src={userData?.profilePicture || ""} />
              <AvatarFallback className="bg-white/20 text-white text-lg font-semibold">
                {userData?.name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0 flex flex-col items-start gap-0.5">
              <span className="font-medium text-sm block truncate">
                {userData?.name || "User"}
              </span>
              <p className="text-white/80 text-sm">{userData?.email}</p>

              {userData?.isMember && (
                <Dialog>
                                  <DialogTrigger asChild>
                                    <div className="flex items-center justify-center gap-1 my-1 cursor-pointer">
                                      <div
                  className={cn(
                    "flex items-center gap-1 px-2 py-1 rounded-sm",
                    getMemberTierColor(userData?.membershipTier || "")
                  )}
                >
                  <Crown className="h-2.5 w-2.5" />
                  <span className="text-xs font-semibold">
                    {userData?.membershipTier.toUpperCase() === "GOLD"
                      ? tl("Pages.userDashboard.memberTier.gold")
                      : userData?.membershipTier.toUpperCase() === "SILVER"
                      ? tl("Pages.userDashboard.memberTier.silver")
                      : userData?.membershipTier.toUpperCase() === "PLATINUM"
                      ? tl("Pages.userDashboard.memberTier.platinum")
                      : tl("Pages.userDashboard.memberTier.nonMember")}
                  </span>
                </div>
                                    </div>
                                  </DialogTrigger>
                
                                  {/* popup-nya */}
                                  <DialogContent className="p-0 bg-transparent border-0 max-w-sm">
                                    <DialogTitle className="sr-only">Membership Card</DialogTitle>
                                    {isLoadingMembership ? (
                                      <div className="p-8 text-center bg-white rounded-xl shadow">
                                        <p className="text-gray-600 text-sm">Loading member card...</p>
                                      </div>
                                    ) : memberInfo ? (
                                      <MembershipCard membership={memberInfo} />
                                    ) : (
                                      <div className="p-8 text-center bg-white rounded-xl shadow">
                                        <p className="text-gray-600 text-sm">No member card data found.</p>
                                      </div>
                                    )}
                                  </DialogContent>
                                </Dialog>
              )}
            </div>

            <Button
              onClick={handleLogout}
              className="bg-red-50 text-red-500 hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* ====== Section: Balance + Voucher + Coupon ====== */}
      <div className="px-6 pb-4">
        <div className="flex flex-col gap-2 bg-gradient-to-r from-sunshine-600 to-sunshine-700 rounded-sm p-1 -mt-8 h-16">
          <div className="flex gap-3 bg-white rounded-sm h-full px-4">
            {/* Saldo reseller (jika ada) */}
            {userData?.isReseller && (
              <div className="flex items-center gap-2 flex-1 flex-col justify-center">
                <div className="flex flex-col items-center">
                  <p className="font-semibold text-xs">
                    {formatRupiah(userData?.balance || 0)}
                  </p>
                  <p className="text-xs text-black/80">
                    {tl("Pages.userDashboard.userSummary.balance")}
                  </p>
                </div>
              </div>
            )}

            {/* Voucher clickable */}
            <button
              onClick={() => router.push("/user/voucher")}
              className="flex items-center gap-2 flex-1 flex-col justify-center hover:bg-black/5 rounded-sm transition"
            >
              <div className="flex flex-col items-center">
                <p className="font-semibold text-sm">
                  {userData?.voucherCount || 0}
                </p>
                <p className="text-xs text-black/80">
                  {tl("Pages.userDashboard.userSummary.vouchers")}
                </p>
              </div>
            </button>

            {/* Coupon clickable */}
            <button
              onClick={() => router.push("/user/coupon")}
              className="flex items-center gap-2 flex-1 flex-col justify-center hover:bg-black/5 rounded-sm transition"
            >
              <div className="flex flex-col items-center">
                <p className="font-semibold text-sm">
                  {userData?.couponCount || 0}
                </p>
                <p className="text-xs text-black/80">
                  {tl("Pages.userDashboard.userSummary.coupons")}
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ====== Section: Menu ====== */}
      <div className="w-full px-4 ">
        <p className="font-semibold text-lg">Menu</p>
        <Card className="grid grid-cols-5 w-full items-center mt-3 bg-white rounded-sm shadow-sm py-4 px-3 flex-row">
          <Link
            href="/user/wishlist"
            className="flex flex-col items-center gap-1.5 flex-1"
          >
            <Heart className="size-5" />
            <p className="text-[10px]">Wishlist</p>
          </Link>
          <Link
            href="/user/voucher"
            className="flex flex-col items-center gap-1.5 flex-1"
          >
            <TicketPercent className="size-5" />
            <p className="text-[10px]">Voucher</p>
          </Link>
          <Link
            href="/user/coupon"
            className="flex flex-col items-center gap-1.5 flex-1"
          >
            <BadgePercent className="size-5" />
            <p className="text-[10px]">Coupon</p>
          </Link>
          <Link
            href="/user/purchase-history"
            className="flex flex-col items-center gap-1.5 flex-1"
          >
            <Package className="size-5" />
            <p className="text-[10px]">
              {tl("Pages.userDashboard.navigation.purchaseHistory")}
            </p>
          </Link>
          <Link
            href="/user/address"
            className="flex flex-col items-center gap-1.5 flex-1"
          >
            <MapPin className="size-5" />
            <p className="text-[10px]">
              {tl("Pages.userDashboard.navigation.address")}
            </p>
          </Link>
          <Link
            href="/user/pending-payment"
            className="flex flex-col items-center gap-1.5 flex-1"
          >
            <CreditCard className="size-5" />
            <p className="text-[10px]">
              {tl("Pages.userDashboard.navigation.pendingPayment")}
            </p>
          </Link>
          <Link
            href="/user/notifications"
            className="flex flex-col items-center gap-1.5 flex-1"
          >
            <Bell className="size-5" />
            <p className="text-[10px]">
              {tl("Pages.userDashboard.navigation.notifications")}
            </p>
          </Link>
          <Link
            href="/user/settings"
            className="flex flex-col items-center gap-1.5 flex-1"
          >
            <Settings className="size-5" />
            <p className="text-[10px]">Settings</p>
          </Link>
        </Card>
      </div>
    </div>
  );
}
