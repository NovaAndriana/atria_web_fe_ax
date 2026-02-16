"use client";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription as DialogDescriptionComponent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MembershipCard } from "./MembershipCard";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import { Membership } from "@/lib/api/membership/membership-api";
import JoinResellerButton from "../reseller/JoinResellerButton";

import { Crown, Star, Award, AlertTriangle } from "lucide-react";
import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";
import { useTranslations } from "next-intl";
import { generateCloudfrontUrl } from "@/utils/url";

interface MembershipDetailsProps {
  membership: Membership;
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="group flex flex-col items-start sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-3 pt-2 hover:bg-gray-50/50 px-2 -mx-2 rounded-sm transition-colors">
      <span className="text-sm font-medium text-gray-600">{label}</span>
      <span className="text-sm text-gray-900 sm:text-right font-semibold">
        {value || "-"}
      </span>
    </div>
  );
}

export function MembershipDetails({ membership }: MembershipDetailsProps) {
  const t = useTranslations();

  const membershipConfig = {
    GOLD: {
      gradient: "from-sunshine-600 via-sunshine-700 to-sunshine-800",
      bgColor: "bg-sunshine-200",
      badgeColor: "bg-sunshine-800 text-white border-0",
      icon: Crown,
      title: t("Pages.membership.details.goldTitle"),
      subtitle: t("Pages.membership.details.goldSubtitle"),
      perks: [
        t("Pages.membership.details.goldPerks.0"),
        t("Pages.membership.details.goldPerks.1"),
        t("Pages.membership.details.goldPerks.2"),
      ],
    },
    SILVER: {
      gradient: "from-gray-400 via-gray-500 to-gray-600",
      bgColor: "bg-gray-100",
      badgeColor: "bg-gray-700 text-white border-0",
      icon: Star,
      title: t("Pages.membership.details.silverTitle"),
      subtitle: t("Pages.membership.details.silverSubtitle"),
      perks: [
        t("Pages.membership.details.silverPerks.0"),
        t("Pages.membership.details.silverPerks.1"),
        t("Pages.membership.details.silverPerks.2"),
      ],
    },
    PLATINUM: {
      gradient: "from-neutral-500 via-neutral-600 to-neutral-700",
      bgColor: "bg-neutral-100",
      badgeColor: "bg-neutral-400 text-white border-0",
      icon: Award,
      title: t("Pages.membership.details.platinumTitle"),
      subtitle: t("Pages.membership.details.platinumSubtitle"),
      perks: [
        t("Pages.membership.details.platinumPerks.0"),
        t("Pages.membership.details.platinumPerks.1"),
        t("Pages.membership.details.platinumPerks.2"),
      ],
    },
  };

  const config = membershipConfig[membership.mmi_membership_level];
  const IconComponent = config.icon;

  return (
    <Card className="shadow-sm rounded-sm bg-white w-full overflow-hidden border-0 relative gap-0">
      <div
        className={`bg-gradient-to-br ${config.gradient} p-6 sm:p-10 relative z-10`}
      >
        <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-6">
          <div className="relative shrink-0">
            <Image
              src={generateCloudfrontUrl("/web-assets/images/icon-user.webp")}
              alt="User avatar"
              width={90}
              height={90}
              className="rounded-full border-4 border-white/30 shadow-xl"
            />
            <div className="absolute -top-1 -right-1 bg-white rounded-full p-1.5 shadow-lg">
              <IconComponent className="w-4 h-4 text-gray-700" />
            </div>
          </div>
          <div className="text-white flex-1">
            <h2 className="font-semibold text-2xl sm:text-3xl tracking-wide mb-2">
              {membership.mmi_full_name}
            </h2>
            <Badge
              className={`font-semibold px-4 py-2 rounded-full text-sm shadow-lg ${config.badgeColor}`}
            >
              {config.title}
            </Badge>
            <p className="text-white/90 text-sm mt-2 font-medium">
              {config.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Member Perks Banner */}
      <div
        className={`${config.bgColor} px-4 sm:px-8 py-4 border-b relative z-10`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-700">
              {t("Pages.membership.details.benefits")}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {config.perks.map((perk, index) => (
              <span
                key={index}
                className="text-xs bg-white/80 px-2 py-1 rounded-full text-gray-600 font-medium"
              >
                {perk}
              </span>
            ))}
          </div>
        </div>
      </div>

      <CardContent className="p-6 sm:p-8 space-y-1 relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-800">
            {t("Pages.membership.details.accountInfo")}
          </h3>
        </div>
        <DetailRow
          label={t("Pages.membership.details.memberId")}
          value={membership.mmi_atria_id?.toString()}
        />
        <DetailRow
          label={t("Pages.membership.details.registrationDate")}
          value={
            membership.mmi_created_date
              ? new Date(membership.mmi_created_date).toLocaleDateString()
              : "-"
          }
        />
        <DetailRow
          label={t("Pages.membership.details.religion")}
          value={membership.mmi_religion}
        />
        <DetailRow
          label={t("Pages.membership.details.nik")}
          value={membership.mmi_nik}
        />
        <DetailRow
          label={t("Pages.membership.details.address")}
          value={membership.mmi_main_address}
        />
        <DetailRow
          label={t("Pages.membership.details.postalCode")}
          value={membership.mmi_postal_code}
        />
        <DetailRow
          label={t("Pages.membership.details.phone")}
          value={membership.mmi_phone_number}
        />
        <DetailRow
          label={t("Pages.membership.details.store")}
          value={membership.mmi_member_store_no}
        />
      </CardContent>
      {/* Action Cards */}
      <CardFooter className="w-full items-stretch bg-gray-50/50 p-6 sm:p-8 border-t">
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Kolom kiri */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full h-12">
                {t("Pages.membership.memberCard.button")}
              </Button>
            </DialogTrigger>
            <DialogContent className="p-0 bg-transparent border-0 max-w-sm">
              <DialogTitle className="sr-only">
                {t("Pages.membership.memberCard.dialogTitle")}
              </DialogTitle>
              <DialogDescriptionComponent className="sr-only">
                {t("Pages.membership.memberCard.dialogDescription")}
              </DialogDescriptionComponent>
              <MembershipCard membership={membership} />
            </DialogContent>
          </Dialog>

          {/* Kolom kanan */}
          <JoinResellerButton
            label={t("Pages.membership.reseller.button")}
            className="w-full h-12 bg-gray-800 text-white"
          />
        </div>
      </CardFooter>
    </Card>
  );
}

export function MembershipDetailsSkeleton() {
  return (
    <Card className="shadow-2xl rounded-3xl bg-white w-full overflow-hidden border-0 relative">
      <div className="bg-gradient-to-br from-gray-300 to-gray-400 p-6 sm:p-10 animate-pulse">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative shrink-0">
            <Skeleton className="w-24 h-24 rounded-full border-4 border-white/30" />
            <div className="absolute -top-1 -right-1 bg-white rounded-full p-1.5">
              <Skeleton className="w-4 h-4 rounded-full" />
            </div>
          </div>
          <div className="space-y-3 flex-1 w-full text-center sm:text-left sm:w-auto">
            <Skeleton className="h-8 w-3/4 sm:w-64 mx-auto sm:mx-0" />
            <Skeleton className="h-6 w-1/2 sm:w-32 rounded-full mx-auto sm:mx-0" />
            <Skeleton className="h-4 w-2/3 sm:w-48 mx-auto sm:mx-0" />
          </div>
        </div>
      </div>

      <div className="bg-gray-50 px-4 sm:px-8 py-4 border-b">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-2">
          <Skeleton className="h-4 w-32" />
          <div className="flex gap-2 flex-wrap">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
        </div>
      </div>

      <CardContent className="p-6 sm:p-8">
        <Skeleton className="h-6 w-40 mb-4" />
        <div className="space-y-4">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-3 pt-2"
            >
              <Skeleton className="h-4 w-24 mb-1 sm:mb-0" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row gap-4 p-6 sm:p-8 border-t">
        <Skeleton className="h-10 w-full rounded-sm" />
        <Skeleton className="h-10 w-full rounded-sm" />
      </CardFooter>
    </Card>
  );
}

// Enhanced MembershipIndex component
export default function MembershipIndex() {
  const { data: membership, isLoading, isError, error } = useMembershipInfo();
  const t = useTranslations();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-12">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
              <Crown className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">
                {t("Pages.membership.dashboard.title")}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2">
              {t("Pages.membership.dashboard.welcome")}
            </h1>
            <p className="text-gray-600">
              {t("Pages.membership.dashboard.description")}
            </p>
          </div>
          <MembershipDetailsSkeleton />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-12">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
              <div className="mb-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">
                  {t("Pages.membership.status.errorTitle")}
                </h2>
                <p className="text-gray-600 mb-6">
                  {error?.message || t("Pages.membership.status.errorMessage")}
                </p>
                <Button
                  onClick={() => window.location.reload()}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  {t("Pages.membership.status.tryAgain")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!membership) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-12">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
              <div className="mb-4">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-yellow-600" />
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">
                  {t("Pages.membership.status.notFoundTitle")}
                </h2>
                <p className="text-gray-600 mb-6">
                  {t("Pages.membership.status.notFoundMessage")}
                </p>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  {t("Pages.membership.status.contactSupport")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2">
            {t("Pages.membership.dashboard.welcomeBack", {
              name: membership.mmi_full_name?.split(" ")[0] || "",
            })}
          </h1>
          <p className="text-gray-600">
            {t("Pages.membership.dashboard.description")}
          </p>
        </div>
        <MembershipDetails membership={membership} />
      </div>
    </div>
  );
}
