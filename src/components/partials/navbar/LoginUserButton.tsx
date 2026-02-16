import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useResellerStatus } from "@/lib/api/reseller/use-reseller-status";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Settings,
  LogOut,
  Heart,
  Plus,
  Truck,
  Crown,
  Wallet,
  Star,
  Gift,
  TicketPercent,
  Store,
} from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { useUser } from "@/lib/api/user/user-hooks";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MembershipCard } from "@/components/pages/membership/MembershipCard";
import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";

export default function LoginUserButton({
  setNavMenuHovered,
}: {
  setNavMenuHovered: (s: boolean) => void;
}) {

  const { data: memberInfo, isLoading: isLoadingMembership } = useMembershipInfo();
  const { status, data: session } = useSession();
  const userUuid =
    session?.user &&
    "uuid" in session.user &&
    typeof (session.user as any).uuid === "string"
      ? (session.user as any).uuid
      : undefined;

  const { data: userData } = useUser();
  const isLoading = status === "loading";
  const t = useTranslations();

  const [isOpen, setOpen] = useState(false);
  const router = useRouter();
  const timerRef = useRef<number | null>(null);
  const [isHoverDisabled, setHoverDisabled] = useState(false);
  const [_, startTransition] = useTransition();
  const [isLeaving, setIsLeaving] = useState(false);

  // ✅ pakai data dari hook
  const { isLoading: isRsLoading, data: rs } = useResellerStatus(userUuid);
  const isReseller = rs?.isReseller ?? false;
  const resellerUuid = rs?.resellerUuid;

  // simpan uuid reseller (opsional)
  useEffect(() => {
    if (isReseller && resellerUuid)
      localStorage.setItem("reseller_uuid", resellerUuid);
    else if (!isReseller) localStorage.removeItem("reseller_uuid");
  }, [isReseller, resellerUuid]);

  useEffect(() => {
    if (status === "unauthenticated" && typeof window !== "undefined") {
      localStorage.removeItem("reseller_uuid");
    }
  }, [status]);

  // useEffect(() => {
  //   console.log("[LoginUserButton] userUuid:", userUuid);
  //   console.log("[LoginUserButton] reseller:", {
  //     isRsLoading,
  //     isReseller,
  //     resellerUuid,
  //     raw: rs?.raw,
  //   });
  // }, [userUuid, isRsLoading, isReseller, resellerUuid, rs]);

  const handleOpenChange = (open: boolean) => {
    if (isHoverDisabled) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (open) {
      setOpen(true);
      setNavMenuHovered(true);
    } else {
      timerRef.current = window.setTimeout(() => {
        setOpen(false);
        setNavMenuHovered(false);
      }, 100);
    }
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("is_reseller");
      localStorage.removeItem("reseller_uuid");
    }
    handleClose();
    signOut({ callbackUrl: "/" });
  };

  const handleUserButtonClick = () => {
    setHoverDisabled(true);
    setOpen(false);
    setNavMenuHovered(false);
    startTransition(() => {
      router.push("/user/settings");
    });
  };

  const handleClose = () => {
    setOpen(false);
    setNavMenuHovered(false);
  };

  const handleMouseLeave = () => {
    handleOpenChange(false);
    if (isHoverDisabled) setHoverDisabled(false);
  };

  const formatPoints = (points: number) =>
    new Intl.NumberFormat("id-ID").format(points);

  const gradientTierColor = {
    GOLD: "from-sunshine-700 to-sunshine-800",
    SILVER: "from-gray-700 to-gray-800",
    PLATINUM: "from-neutral-600 to-neutral-700",
  };

  const tNav = useTranslations("Pages.userDashboard.navigation");

  return isLoading ? (
    <Skeleton className="size-9 rounded-full" />
  ) : session ? (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id="user-button"
          variant="ghost_2"
          size="icon"
          className="text-sm flex justify-center gap-2"
          onClick={handleUserButtonClick}
          onMouseEnter={() => handleOpenChange(true)}
          onMouseLeave={handleMouseLeave}
        >
          <Avatar className="size-8">
            <AvatarImage src={userData?.profilePicture || ""} />
            <AvatarFallback className="text-xs bg-gray-100">
              {session.user?.name?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        alignOffset={-40}
        className="w-80 p-0 bg-transparent border-none"
        onMouseEnter={() => {
          if (isLeaving) return;
          handleOpenChange(true);
        }}
        onMouseLeave={() => {
          setIsLeaving(true);
          handleOpenChange(false);
        }}
        onAnimationEnd={() => {
          if (isLeaving) setIsLeaving(false);
        }}
      >
        <div className="bg-white rounded-sm shadow-lg overflow-hidden border-none">
          <Card
            className={cn(
              `bg-gradient-to-br text-white border-0 rounded-b-none`,
              userData?.membershipTier
                ? gradientTierColor[
                    userData.membershipTier as keyof typeof gradientTierColor
                  ]
                : "from-gray-700 to-gray-800"
            )}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <Avatar className="h-12 w-12 border-2 border-white/20">
                  <AvatarImage src={session.user?.image || ""} />
                  <AvatarFallback className="text-lg font-semibold bg-white/20 text-white">
                    {userData?.name?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold truncate">
                    {userData?.name || "User"}
                  </h4>
                  <p className="text-xs text-white/80 truncate">
                    {userData?.email || "user@example.com"}
                  </p>

                  
                  {userData?.isMember && userData?.membershipTier && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <div
                        className="
                          flex items-center gap-1 mt-1 px-2 py-1 rounded-md
                          cursor-pointer select-none
                          transition-all duration-150 ease-in-out
                          hover:scale-105 hover:bg-white/10
                          active:scale-95
                          hover:shadow-[0_0_8px_rgba(255,255,255,0.3)]
                        "
                      >
                        <Crown className="h-2.5 w-2.5 text-yellow-300 drop-shadow-[0_0_3px_rgba(255,255,255,0.5)]" />
                        <span className="text-xs font-semibold tracking-wide">
                          {userData?.membershipTier.toUpperCase() === "GOLD"
                            ? t("Pages.userDashboard.memberTier.gold")
                            : userData?.membershipTier.toUpperCase() === "SILVER"
                            ? t("Pages.userDashboard.memberTier.silver")
                            : userData?.membershipTier.toUpperCase() === "PLATINUM"
                            ? t("Pages.userDashboard.memberTier.platinum")
                            : t("Pages.userDashboard.memberTier.nonMember")}
                        </span>
                      </div>
                    </DialogTrigger>

                    {/* popup-nya */}
                    <DialogContent
                      className="
                        p-0 bg-transparent border-0 max-w-sm
                        data-[state=open]:animate-in data-[state=closed]:animate-out
                        data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0
                        data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95
                      "
                    >
                      <DialogTitle className="sr-only">Membership Card</DialogTitle>

                      {isLoadingMembership ? (
                        <div className="p-8 text-center bg-white rounded-xl shadow">
                          <p className="text-gray-600 text-sm animate-pulse">
                            Loading member card...
                          </p>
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
              </div>

              <div
                className={cn(
                  "grid gap-3",
                  userData?.isMember ? "grid-cols-3" : "grid-cols-2"
                )}
              >
                {/* Points (member only, not clickable) */}
                {userData?.isMember && (
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Star className="h-3 w-3" />
                      <span className="text-xs text-white/80">
                        {t("Pages.userDashboard.userSummary.points")}
                      </span>
                    </div>
                    <p className="text-xs font-semibold">
                      {formatPoints(userData?.points || 0)}
                    </p>
                  </div>
                )}

                {/* Voucher (clickable) */}
                <button
                  onClick={() => router.push("/user/voucher")}
                  className="text-center hover:bg-white/10 rounded-md transition p-1"
                >
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Gift className="h-3 w-3" />
                    <span className="text-xs text-white/80">
                      {t("Pages.userDashboard.userSummary.vouchers")}
                    </span>
                  </div>
                  <p className="text-xs font-semibold">
                    {userData?.voucherCount || 0}
                  </p>
                </button>

                {/* Coupon (clickable) */}
                <button
                  onClick={() => router.push("/user/coupon")}
                  className="text-center hover:bg-white/10 rounded-md transition p-1"
                >
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <TicketPercent className="h-3 w-3" />
                    <span className="text-xs text-white/80">
                      {t("Pages.userDashboard.userSummary.coupons")}
                    </span>
                  </div>
                  <p className="text-xs font-semibold">
                    {userData?.couponCount || 0}
                  </p>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Menu Items */}
          <div className="p-2 space-y-1">
            <Link href="/user/wishlist" onClick={handleClose}>
              <Button
                variant="ghost"
                className="w-full justify-start text-sm h-9 px-3 hover:bg-accent/50"
              >
                <Heart className="h-4 w-4 mr-3" />
                {t("Pages.userDashboard.navigation.wishlist")}
              </Button>
            </Link>

            <Link href="/user/pending-payment" onClick={handleClose}>
              <Button
                variant="ghost"
                className="w-full justify-start text-sm h-9 px-3 hover:bg-accent/50"
              >
                <Truck className="h-4 w-4 mr-3" />
                {t("Pages.userDashboard.navigation.trackOrder")}
              </Button>
            </Link>

            <Link href="/membership" onClick={handleClose}>
              <Button
                variant="ghost"
                className="w-full justify-start text-sm h-9 px-3 hover:bg-accent/50"
              >
                <Crown className="h-4 w-4 mr-3" />
                {t("Pages.userDashboard.navigation.membership")}
              </Button>
            </Link>

            {/* ✅ tampilkan hanya jika reseller */}
            {!isRsLoading && isReseller && (
              <>
                <Link href="/reseller/catalog" onClick={handleClose}>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-sm h-9 px-3 hover:bg-accent/50"
                  >
                    <Store className="h-4 w-4 mr-3" />
                    {tNav("resellerStore")}
                  </Button>
                </Link>

                <Link href="/reseller/transaction" onClick={handleClose}>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-sm h-9 px-3 hover:bg-accent/50"
                  >
                    <Wallet className="h-4 w-4 mr-3" />
                    {tNav("resellerTransaction")}
                  </Button>
                </Link>

                <Link href="/reseller/bank-accounts" onClick={handleClose}>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-sm h-9 px-3 hover:bg-accent/50"
                  >
                    <Plus className="h-4 w-4 mr-3" />
                    {tNav("resellerBankAccounts")}
                  </Button>
                </Link>
              </>
            )}

            <Link href="/user/settings" onClick={handleClose}>
              <Button
                variant="ghost"
                className="w-full justify-start text-sm h-9 px-3 hover:bg-accent/50"
              >
                <Settings className="h-4 w-4 mr-3" />
                {t("Pages.userDashboard.navigation.accountSettings")}
              </Button>
            </Link>
          </div>

          <Separator />

          <div className="p-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-sm h-9 px-3 hover:bg-red-50 hover:text-red-600 text-red-400"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-3" />
              {t("Pages.userDashboard.navigation.signOut")}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  ) : (
    // ... tombol masuk/daftar ...
    <div className="flex items-center gap-2 ml-2">
      <Link href="/login">
        <Button
          variant="outline_black"
          size="sm"
          className="text-sm text-black rounded-full px-5 h-9"
        >
          Masuk
        </Button>
      </Link>
      <Link href="/login">
        <Button
          size="sm"
          variant="default_black"
          className="text-sm rounded-full px-5 h-9"
        >
          Daftar
        </Button>
      </Link>
    </div>
  );
}
