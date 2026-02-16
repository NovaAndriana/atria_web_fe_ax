"use client";

import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { cn } from "@/lib/utils";

dayjs.extend(duration);

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface TimeUnitProps {
  value: number;
  type: "banner" | "detail";
}

interface FlashSaleCountdownProps {
  targetDate: string;
  type?: "banner" | "detail";
  onComplete?: () => void;
}

const formatTime = (time: number): string => {
  return time.toString().padStart(2, "0");
};

const TimeUnit: React.FC<TimeUnitProps> = ({ value, type }) => (
  <div
    className={cn(
      "flex items-center justify-center font-semibold text-white",
      type === "banner" && "bg-red-600 text-xl w-12 h-12 rounded-sm",
      type === "detail" && "bg-black text-xs w-6 h-6 rounded-sm"
    )}
  >
    {formatTime(value)}
  </div>
);

const FlashSaleCountdown: React.FC<FlashSaleCountdownProps> = ({
  targetDate,
  type = "banner",
  onComplete,
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = dayjs();
      const end = dayjs(targetDate);
      const diff = end.diff(now);

      if (diff > 0) {
        const d = dayjs.duration(diff);
        setTimeLeft({
          days: d.days(),
          hours: d.hours(),
          minutes: d.minutes(),
          seconds: d.seconds(),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        if (onComplete) onComplete();
        if (timer) clearInterval(timer);
      }
    };

    const timer = setInterval(calculateTimeLeft, 1000);
    calculateTimeLeft();
    return () => clearInterval(timer);
  }, [targetDate, onComplete]);

  if (!timeLeft) {
    return (
      <div className="flex items-center space-x-1 animate-pulse">
        <div
          className={cn(
            "bg-gray-300 rounded",
            type === "banner" ? "w-12 h-12" : "w-6 h-6"
          )}
        ></div>
        <div
          className={cn(
            "bg-gray-300 rounded",
            type === "banner" ? "w-12 h-12" : "w-6 h-6"
          )}
        ></div>
        <div
          className={cn(
            "bg-gray-300 rounded",
            type === "banner" ? "w-12 h-12" : "w-6 h-6"
          )}
        ></div>
      </div>
    );
  }

  const totalHours =
    timeLeft.days > 0 ? timeLeft.days * 24 + timeLeft.hours : timeLeft.hours;

  const Separator = () => (
    <div
      className={cn(
        "font-semibold",
        type === "banner"
          ? "text-2xl text-gray-400"
          : "text-sm text-black px-0.5"
      )}
    >
      :
    </div>
  );

  return (
    <div className="flex items-center space-x-0.5">
      {type === "banner" && timeLeft.days > 0 && (
        <>
          <TimeUnit value={timeLeft.days} type={type} />
          <Separator />
        </>
      )}
      <TimeUnit
        value={type === "detail" ? totalHours : timeLeft.hours}
        type={type}
      />
      <Separator />
      <TimeUnit value={timeLeft.minutes} type={type} />
      <Separator />
      <TimeUnit value={timeLeft.seconds} type={type} />
    </div>
  );
};

export default FlashSaleCountdown;
