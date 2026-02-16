"use client";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Membership } from "@/lib/api/membership/membership-api";
import { generateCloudfrontUrl } from "@/utils/url";
import { Crown, Star, Award } from "lucide-react";

interface MembershipDetailsProps {
  membership: Membership;
}

export function MembershipDetails({ membership }: MembershipDetailsProps) {
  const t = useTranslations();

  if (!membership) {
    return (
      <Card className="p-8 text-center bg-white rounded-2xl shadow-xl">
        <Skeleton className="h-8 w-48 mx-auto mb-3" />
        <Skeleton className="h-4 w-64 mx-auto" />
      </Card>
    );
  }

  const membershipConfig = {
    GOLD: {
      gradient: "from-sunshine-600 via-sunshine-700 to-sunshine-800",
      bgColor: "bg-sunshine-200",
      badgeColor: "bg-sunshine-800 text-white border-0",
      icon: Crown,
      title: "Gold Member",
      subtitle: "Atria Elite Customer",
    },
    SILVER: {
      gradient: "from-gray-400 via-gray-500 to-gray-600",
      bgColor: "bg-gray-100",
      badgeColor: "bg-gray-700 text-white border-0",
      icon: Star,
      title: "Silver Member",
      subtitle: "Loyalty Silver Tier",
    },
    PLATINUM: {
      gradient: "from-neutral-500 via-neutral-600 to-neutral-700",
      bgColor: "bg-neutral-100",
      badgeColor: "bg-neutral-400 text-white border-0",
      icon: Award,
      title: "Platinum Member",
      subtitle: "Premium Exclusive Member",
    },
  };

  const level = membership.mmi_membership_level || "SILVER";
  const config = membershipConfig[level as keyof typeof membershipConfig];
  const IconComponent = config.icon;

  return (
    <Card className="shadow-2xl rounded-3xl bg-white overflow-hidden border-0 relative">
      {/* Header Gradient */}
      <div className={`bg-gradient-to-br ${config.gradient} p-8 sm:p-10`}>
        <div className="flex flex-col sm:flex-row items-center gap-6 text-white">
          <div className="relative">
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
          <div className="text-center sm:text-left">
            <h2 className="text-2xl font-semibold tracking-wide">
              {membership.mmi_full_name || "Atria Member"}
            </h2>
            <Badge
              className={`font-semibold mt-2 px-4 py-1.5 rounded-full ${config.badgeColor}`}
            >
              {config.title}
            </Badge>
            <p className="text-white/80 text-sm mt-2">{config.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Details */}
      <CardContent className="p-6 sm:p-8 space-y-3 text-gray-700">
        <Detail label="Member ID" value={membership.mmi_atria_id?.toString()} />
        <Detail label="NIK" value={membership.mmi_nik} />
        <Detail label="Alamat" value={membership.mmi_main_address} />
        <Detail label="Kode Pos" value={membership.mmi_postal_code} />
        <Detail label="Telepon" value={membership.mmi_phone_number} />
        <Detail label="No. Toko Anggota" value={membership.mmi_member_store_no} />
        <Detail
          label="Tanggal Registrasi"
          value={
            membership.mmi_created_date
              ? new Date(membership.mmi_created_date).toLocaleDateString("id-ID")
              : "-"
          }
        />
      </CardContent>

      <CardFooter className="bg-gray-50/80 p-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} Atria Furnishings & Mattress
      </CardFooter>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between text-sm border-b border-gray-100 pb-2">
      <span className="font-medium text-gray-600">{label}</span>
      <span className="text-gray-900 font-semibold">{value || "-"}</span>
    </div>
  );
}
