"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";
import {
  User,
  Heart,
  Gift,
  ShoppingBag,
  Clock,
  LogOut,
  Settings,
  TicketPercent,
  MapPin,
  List,
  Store,
  ReceiptText,
  Wallet,
  Bell,
} from "lucide-react";

import { useUser } from "@/lib/api/user/user-hooks";

/** ⬇️ pakai hook yang SUDAH ADA di project */
import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";
import { useReseller } from "@/lib/api/reseller/reseller-hooks";

import { cn } from "@/lib/utils";

export default function UserNavigation() {
  const t = useTranslations();
  const tNav = useTranslations("Pages.userDashboard.navigation");
  const router = useRouter();
  const { data: user } = useUser();

  // 1) Ambil uuid user dari membership info
  const { data: memberInfo } = useMembershipInfo();
  const userUuid = memberInfo?.mmi_user_uuid ?? undefined;

  // 2) Ambil data reseller → kalau ada uuid berarti reseller
  const { data: resellerData } = useReseller(userUuid ?? "");
  const resellerUUID = resellerData?.uuid;
  const isReseller = Boolean(resellerUUID);

  // 3) Ambil saldo komisi
  // const { data: balanceData } = useWalletBalance(resellerUUID ?? "");
  // const commissionBalance = balanceData?.mrw_balance ?? 0;

  const handleLogout = () => signOut({ callbackUrl: "/" });

  function Summary() {
    if (!user) return null;

    return (
      <div className="px-4 pt-2 pb-1 space-y-2">
        {/* Saldo Reseller: hanya tampil kalau memang reseller */}
        {/* {!isLoadingReseller && isReseller && (
          <div className="flex items-center justify-between rounded-md border px-3 py-2">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              <span className="text-sm">Saldo Reseller</span>
            </div>
            <span className="text-sm font-semibold">
              {formatRupiah(commissionBalance)}
            </span>
          </div>
        )} */}

        {/* Poin member */}
        {/* {user?.isMember && (
          <div className="flex items-center justify-between rounded-md border px-3 py-2">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              <span className="text-sm">
                {t("Pages.userDashboard.userSummary.points")}
              </span>
            </div>
            <span className="text-sm font-semibold">
              {new Intl.NumberFormat("id-ID").format(user?.points ?? 0)}
            </span>
          </div>
        )} */}
      </div>
    );
  }

  const baseSections = [
    {
      key: "profile",
      label: t("Pages.userDashboard.navigation.myProfile"),
      icon: User,
      items: [
        {
          key: "address",
          label: t("Pages.userDashboard.navigation.address"),
          icon: MapPin,
          route: "/user/address",
        },
        {
          key: "wishlist",
          label: t("Pages.userDashboard.navigation.wishlist"),
          icon: Heart,
          route: "/user/wishlist",
        },
        {
          key: "voucher",
          label: t("Pages.userDashboard.navigation.voucher"),
          icon: Gift,
          route: "/user/voucher",
          _badge: user?.voucherCount ?? 0,
        },
        {
          key: "coupon",
          label: t("Pages.userDashboard.navigation.coupon"),
          icon: TicketPercent,
          route: "/user/coupon",
          _badge: user?.couponCount ?? 0,
        },
        {
          key: "notifications",
          label: t("Pages.userDashboard.navigation.notifications"),
          icon: Bell,
          route: "/user/notifications",
        },
        {
          key: "settings",
          label: t("Pages.userDashboard.navigation.accountSettings"),
          icon: Settings,
          route: "/user/settings",
        },
      ],
    },
    {
      key: "purchase",
      label: t("Pages.userDashboard.navigation.purchase"),
      icon: ShoppingBag,
      items: [
        {
          key: "purchase-history",
          label: t("Pages.userDashboard.navigation.purchaseHistory"),
          icon: List,
          route: "/user/purchase-history",
        },
        {
          key: "pending-payment",
          label: t("Pages.userDashboard.navigation.pendingPayment"),
          icon: Clock,
          route: "/user/pending-payment",
        },
      ],
    },
  ];

  const sections = isReseller
    ? [
        ...baseSections,
        {
          key: "reseller",
          label: "Reseller",
          icon: Store,
          items: [
            {
              key: "reseller-store",
              label: tNav("resellerStore"),
              icon: Store,
              route: "/reseller/catalog",
            },
            {
              key: "reseller-transaction",
              label: tNav("resellerTransaction"),
              icon: ReceiptText,
              route: "/reseller/transaction",
            },
            {
              key: "reseller-bank",
              label: tNav("resellerBankAccounts"),
              icon: Wallet,
              route: "/reseller/bank-accounts",
            },
          ],
        },
      ]
    : baseSections;

  return (
    <>
      <Summary />

      <nav className="space-y-1">
        {sections.map((section) => {
          const SectionIcon = section.icon as React.ElementType;
          return (
            <div key={section.key}>
              <div className="flex items-center gap-3 px-4 py-3 text-left text-gray-700">
                <SectionIcon className="size-4" />
                <span className="font-medium flex-1">{section.label}</span>
              </div>

              {section.items && (
                <div>
                  {section.items.map((item: any) => {
                    const ItemIcon = item.icon as React.ElementType;
                    const hasBadge =
                      typeof item._badge === "number" && item._badge > 0;
                    return (
                      <button
                        key={item.key}
                        onClick={() => router.push(item.route)}
                        className={cn(
                          "w-full flex items-center gap-3 px-8 py-2 text-left transition-colors text-gray-600 hover:bg-gray-100"
                        )}
                      >
                        <ItemIcon className="size-4" />
                        <span className="text-sm">{item.label}</span>
                        {hasBadge && (
                          <span className="ml-auto inline-flex min-w-[1.25rem] justify-center rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                            {item._badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-4">
        <Button
          variant="ghost_danger"
          className="w-full justify-start"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 mr-3" />
          {t("Pages.userDashboard.navigation.signOut")}
        </Button>
      </div>
    </>
  );
}
