"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Clock, XCircle } from "lucide-react";
import FlashSaleCountdown from "../home/sections/FlashSaleSection/FlashSaleCountdown";

interface FlashSaleInfo {
  status: "ACTIVE" | "UPCOMING" | "ENDED";
  sessionName: string;
  countdownStartDate: string;
  countdownEndDate: string;
  sessionTimeRange: string;
}

interface FlashSaleHeaderProps {
  flashSaleInfo: FlashSaleInfo;
  onCountdownComplete: () => void;
}

const FlashSaleHeader: React.FC<FlashSaleHeaderProps> = ({
  flashSaleInfo,
  onCountdownComplete,
}) => {
  const t = useTranslations();
  const {
    status,
    sessionName,
    countdownStartDate,
    countdownEndDate,
    sessionTimeRange,
  } = flashSaleInfo;

  const getStatusBanner = () => {
    switch (status) {
      case "ACTIVE":
        return {
          Icon: Clock,
          text: t("Pages.promoDetail.flashSaleActive"),
          bgColor: "bg-red-600",
          title: t("Pages.promoDetail.endsIn"),
          targetDate: countdownEndDate,
        };
      case "UPCOMING":
        return {
          Icon: Clock,
          text: t("Pages.promoDetail.flashSaleUpcoming"),
          bgColor: "bg-blue-600",
          title: t("Pages.promoDetail.startsIn"),
          targetDate: countdownStartDate,
        };
      case "ENDED":
        return {
          Icon: XCircle,
          text: t("Pages.promoDetail.flashSaleEnded"),
          bgColor: "bg-gray-500",
          title: null,
          targetDate: null,
        };
      default:
        return null;
    }
  };

  const banner = getStatusBanner();

  if (!banner) return null;

  return (
    <div className="w-full px-5 md:px-12 py-8">
      <div className="bg-white border border-gray-200 rounded-sm p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="flex-1 text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start gap-2 mb-2">
            <div
              className={`flex items-center gap-1.5 text-white text-xs font-semibold px-3 py-1 rounded-full ${banner.bgColor}`}
            >
              <banner.Icon className="size-4" />
              <span>{banner.text}</span>
            </div>
            <span className="text-sm font-semibold text-gray-800">
              {sessionName}
            </span>
          </div>
          <p className="text-sm text-gray-500">{sessionTimeRange}</p>
        </div>

        {banner.targetDate && banner.title && (
          <div className="flex flex-col items-center">
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              {banner.title}
            </h3>
            <FlashSaleCountdown
              targetDate={banner.targetDate}
              onComplete={onCountdownComplete}
            />
          </div>
        )}

        {status === "ENDED" && (
          <div className="text-center text-gray-500">
            <p className="font-semibold">
              {t("Pages.promoDetail.promoHasEnded")}
            </p>
            <p className="text-sm">{t("Pages.promoDetail.checkOtherPromos")}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FlashSaleHeader;
