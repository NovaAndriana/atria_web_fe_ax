"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Bell, AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllNotification,
  markAllAsReadNotification,
} from "@/lib/api/notification/notification-api";
import { useUser } from "@/lib/api/user/user-hooks";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  Package,
  CreditCard,
  Truck,
  Star,
  Gift,
  MessageSquare,
} from "lucide-react";

const getNotificationAppearance = (type: string) => {
  switch (type.toUpperCase()) {
    case "ORDER":
    case "ORDER_CONFIRMED":
      return { icon: Package, color: "bg-blue-500" };
    case "PAYMENT":
      return { icon: CreditCard, color: "bg-green-500" };
    case "DELIVERY":
      return { icon: Truck, color: "bg-orange-500" };
    case "REVIEW":
      return { icon: Star, color: "bg-yellow-500" };
    case "PROMOTION":
      return { icon: Gift, color: "bg-purple-500" };
    case "NEW_MESSAGE":
      return { icon: MessageSquare, color: "bg-cyan-500" };
    default:
      return { icon: Bell, color: "bg-gray-500" };
  }
};

const formatTimeAgo = (isoString: string) => {
  const date = new Date(isoString);
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  let interval = seconds / 3600;
  if (interval > 24) return new Intl.DateTimeFormat().format(date);
  if (interval > 1) return Math.floor(interval) + "h ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + "m ago";
  return "Just now";
};

export default function NotificationsIndex() {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const { data: user } = useUser();
  const userId = user?.id.toString() || "";
  const router = useRouter();

  const {
    data: notifications,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["notifications", userId],
    queryFn: () => getAllNotification(userId),
    enabled: !!user?.id,
    select: (data) =>
      data.map((n) => {
        const { icon, color } = getNotificationAppearance(n.type);
        return {
          id: n.createdAt,
          type: n.type,
          title: n.title,
          message: n.message,
          unread: !n.is_read,
          icon,
          color,
          link: n.cta_link,
          time: formatTimeAgo(n.createdAt),
        };
      }),
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => markAllAsReadNotification(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", userId] });
    },
  });

  const handleMarkAllRead = () => {
    markAllReadMutation.mutate();
  };

  const unreadCount = notifications?.filter((n) => n.unread).length ?? 0;

  if (error) {
    return (
      <Card className="shadow-none border-gray-200 p-12">
        <CardContent className="p-0 text-center">
          <div className="w-24 h-24 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="h-12 w-12 text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {t("Pages.notifications.errorTitle")}
          </h3>
          <p className="text-gray-600 mb-6">
            {t("Pages.notifications.errorDescription")}
          </p>
          <Button
            onClick={() => window.location.reload()}
            className="bg-sunshine hover:bg-sunshine/80 text-black"
          >
            {t("Pages.notifications.retryButton")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="md:text-2xl text-lg font-semibold md:font-semibold">
          {t("Pages.notifications.title")}
        </h1>
        <Button
          variant="link"
          onClick={handleMarkAllRead}
          disabled={unreadCount === 0 || markAllReadMutation.isPending}
        >
          {markAllReadMutation.isPending
            ? t("Pages.notifications.markingAsRead")
            : t("Pages.notifications.markAllAsRead")}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (notifications?.length || 0) === 0 ? (
        <Card className="shadow-none border-gray-200 p-12">
          <CardContent className="p-0 text-center">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Bell className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {t("Pages.notifications.emptyTitle")}
            </h3>
            <p className="text-gray-600 mb-6">
              {t("Pages.notifications.emptyDescription")}
            </p>
            <Button
              onClick={() => router.push("/")}
              className="bg-sunshine hover:bg-sunshine/80 text-black"
            >
              {t("Pages.notifications.startShopping")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications?.map((notification) => {
            const IconComponent = notification.icon;
            return (
              <button
                key={notification.id}
                onClick={() => router.push(notification.link)}
                className={cn(
                  "w-full p-4 border rounded-lg hover:bg-sunshine-50 cursor-pointer",
                  notification.unread && "bg-sunshine-50"
                )}
              >
                <div className="flex items-start space-x-4">
                  <div
                    className={cn(
                      "p-3 rounded-full text-white flex-shrink-0",
                      notification.color
                    )}
                  >
                    <IconComponent className="size-5" />
                  </div>
                  <div className="flex-1 min-w-0 text-start">
                    <div className="flex items-center justify-between">
                      <p className="text-md font-semibold text-gray-900 truncate">
                        {notification.title}
                      </p>
                      {notification.unread && (
                        <div className="size-2.5 bg-sunshine-500 rounded-full flex-shrink-0 ml-3"></div>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {notification.time}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
