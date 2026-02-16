"use client";

import { useUser } from "@/lib/api/user/user-hooks";
import { useTranslations } from "next-intl";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Wallet, Gift, Crown, TicketPercent } from "lucide-react";
import { formatRupiah } from "@/utils/currency";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation"; 

import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";
import { useReseller } from "@/lib/api/reseller/reseller-hooks";
import { useWalletBalance } from "@/lib/api/reseller/reseller-transaction-hooks";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MembershipCard } from "@/components/pages/membership/MembershipCard";

export default function UserCard() {
  
  const t = useTranslations();
  const tNav = useTranslations("Pages.userDashboard.userSummary");
  const router = useRouter(); 

  const { data: userData, isLoading: isLoadingUser } = useUser();
  // const { data: memberInfo } = useMembershipInfo();
  const { data: memberInfo, isLoading: isLoadingMembership } = useMembershipInfo();
  const userUuid = memberInfo?.mmi_user_uuid ?? "";

  const { data: resellerData, isLoading: isLoadingReseller } =
    useReseller(userUuid);
  const resellerUUID = resellerData?.uuid;
  const isReseller = Boolean(resellerUUID);

  const { data: balanceData, isLoading: isLoadingBalance } = useWalletBalance(
    resellerUUID ?? ""
  );
  const commissionBalance = balanceData?.mrw_balance ?? 0;

  const formatPoints = (points: number) =>
    new Intl.NumberFormat("id-ID").format(points);

  const gradientTierColor = {
    GOLD: "from-sunshine-700 to-sunshine-800",
    SILVER: "from-gray-700 to-gray-800",
    PLATINUM: "from-neutral-600 to-neutral-700",
  };

  if (isLoadingUser || !userData) {
    return (
      <div className="bg-gray-700 text-white p-6">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="space-y-2 text-center">
            <Skeleton className="h-5 w-32 mx-auto" />
            <Skeleton className="h-4 w-40 mx-auto" />
            <Skeleton className="h-4 w-16 mx-auto" />
            <Skeleton className="h-4 w-24 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  // === daftar stat, urut: Poin → (Saldo Reseller jika ada) → Voucher → Kupon
  const stats: Array<{
    key: string;
    icon: React.ElementType;
    label: string;
    value: string;
  }> = [
    ...(userData?.isMember
      ? [
          {
            key: "points",
            icon: Star,
            label: tNav("points"),
            value: formatPoints(userData?.points ?? 0),
          },
        ]
      : []),
    ...(isReseller
      ? [
          {
            key: "reseller-balance",
            icon: Wallet,
            label: tNav("resellerBalance"),
            value:
              isLoadingReseller || isLoadingBalance
                ? "—"
                : formatRupiah(commissionBalance),
          },
        ]
      : []),
    {
      key: "voucher",
      icon: Gift,
      label: tNav("vouchers"),
      value: String(userData?.voucherCount ?? 0),
    },
    {
      key: "coupon",
      icon: TicketPercent,
      label: tNav("coupons"),
      value: String(userData?.couponCount ?? 0),
    },
  ];

  // 🧭 peta route
  const routeMap: Record<string, string> = {
    //points: "/user/point",
    voucher: "/user/voucher",
    coupon: "/user/coupon",
  };

  return (
    <div
      className={cn(
        "bg-gradient-to-br text-white p-6",
        userData?.membershipTier
          ? gradientTierColor[
              userData?.membershipTier as keyof typeof gradientTierColor
            ]
          : "from-gray-700 to-gray-800"
      )}
    >
      <div className="flex flex-col items-center gap-4">
        <Avatar className="h-16 w-16 border-2 border-white/20">
          <AvatarImage src={userData.profilePicture || ""} />
          <AvatarFallback className="bg-white/20 text-white text-lg font-semibold">
            {userData?.name?.charAt(0) || "U"}
          </AvatarFallback>
        </Avatar>

        <div className="text-center flex flex-col items-center gap-1">
          <h2 className="text-lg font-semibold">{userData?.name || "User"}</h2>
          <p className="text-white/80 text-sm">{userData?.email}</p>

          {/* Badge Member Sekaligus Popup */}
          {userData?.isMember && userData?.membershipTier && (
            <Dialog>
              <DialogTrigger asChild>
                <div className="flex items-center justify-center gap-1 my-1 cursor-pointer">
                  <Badge
                    variant="member"
                    className="flex items-center gap-1 hover:scale-105 transition-transform"
                  >
                    <Crown className="h-3 w-3" />
                    <span className="text-xs font-semibold">
                      {userData?.membershipTier.toUpperCase()}
                    </span>
                  </Badge>
                </div>
              </DialogTrigger>

              {/* Popup Member Card */}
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

          {userData?.isMember && (
            <span className="text-xs text-white/70">
              {t("Pages.userDashboard.userSummary.memberSince")}{" "}
              {new Date(userData.joinDate).getFullYear()}
            </span>
          )}
        </div>


        {/* Stat row clickable */}
        <div className="flex flex-wrap justify-center gap-3 w-full">
          {stats.map(({ key, icon: Icon, label, value }) => {
            const isClickable = key in routeMap;
            return (
              <button
                key={key}
                onClick={() => isClickable && router.push(routeMap[key])}
                className={cn(
                  "text-center flex-1 min-w-[90px] shrink-0 p-2 rounded-lg transition text-white/90",
                  isClickable
                    ? "cursor-pointer hover:bg-white/10 active:bg-white/20"
                    : "cursor-default"
                )}
              >
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Icon className="h-3 w-3" />
                  <span className="text-xs">{label}</span>
                </div>
                <p className="text-xs font-semibold whitespace-nowrap tabular-nums">
                  {value}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
