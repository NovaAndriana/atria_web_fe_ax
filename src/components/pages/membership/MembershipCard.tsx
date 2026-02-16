import Image from "next/image";
import { cn } from "@/lib/utils";
import { Membership } from "@/lib/api/membership/membership-api";
import { generateCloudfrontUrl } from "@/utils/url";

interface MembershipCardProps {
  membership: Membership;
  className?: string;
}

const cardImages = {
  SILVER: generateCloudfrontUrl("/web-assets/images/card/silver.webp"),
  GOLD: generateCloudfrontUrl("/web-assets/images/card/gold.webp"),
  PLATINUM: generateCloudfrontUrl("/web-assets/images/card/platinum.webp"),
};

export function MembershipCard({ membership, className }: MembershipCardProps) {
  const cardImage = cardImages[membership.mmi_membership_level];

  return (
    <div className={cn("relative w-full max-w-sm mx-auto", className)}>
      <Image
        src={cardImage}
        alt={`${membership.mmi_membership_level} Membership Card`}
        width={500}
        height={300}
        className="w-full h-auto rounded-sm shadow-lg"
        priority
      />
      <div
        className={cn(
          "absolute bottom-6 left-6 text-white",
          membership.mmi_membership_level === "PLATINUM" && "text-white",
          membership.mmi_membership_level === "GOLD" && "text-gray-800",
          membership.mmi_membership_level === "SILVER" && "text-gray-800"
        )}
        style={{ textShadow: "0px 1px 3px rgba(0, 0, 0, 0.3)" }}
      >
        <p className="font-semibold text-lg">{membership.mmi_full_name}</p>
        <p className="text-sm">{membership.mmi_atria_id}</p>
      </div>
    </div>
  );
}
