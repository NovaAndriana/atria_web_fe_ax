"use client";

import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  Package,
  CreditCard,
  Truck,
  Star,
  Gift,
  Bell,
  MessageSquare,
  Loader2,
  AlertTriangle,
  Users,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllNotification,
  markAllAsReadNotification,
} from "@/lib/api/notification/notification-api";
import { useUser } from "@/lib/api/user/user-hooks";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMediaQuery } from "@uidotdev/usehooks";
import { useState } from "react";
import { useTranslations } from "next-intl";

const getNotificationAppearance = (type: string) => {
  switch (type.toUpperCase()) {
    case "ORDER":
    case "ORDER_CONFIRMED":
      return { icon: Package, color: "bg-blue-500" };
    case "MEMBER":
      return { icon: Users, color: "bg-orange-500" };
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

export default function NotificationButton({
  setNavMenuHovered,
}: {
  setNavMenuHovered: (s: boolean) => void;
}) {
  const tl = useTranslations();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { data: user } = useUser();
  const userId = user?.id.toString() || "";
  const router = useRouter();
  const isMobile = useMediaQuery("only screen and (max-width : 768px)");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isHover, setHover] = useState(false);

  // useInitPushNotifications(user?.id.toString());

  const {
    data: notifications,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["notifications", userId, isSheetOpen, isHover],
    queryFn: () => getAllNotification(userId),
    refetchInterval: 15000,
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

  if (!session) {
    return null;
  }

  const renderContent = (inSheet = false) => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-80">
          <Loader2 className="size-6 animate-spin text-gray-500" />
        </div>
      );
    }
    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-80 text-center text-red-600">
          <AlertTriangle className="size-8 mb-2" />
          <p className="font-semibold">Loading Failed</p>
          <p className="text-sm">{error.message}</p>
        </div>
      );
    }
    if (!notifications || notifications.length === 0) {
      return (
        <div className="flex items-center justify-center h-80 text-center text-gray-500">
          You have no new notifications.
        </div>
      );
    }

    return (
      <ScrollArea className={inSheet ? "h-full" : "h-80"}>
        <div className={inSheet ? "p-4 space-y-3" : ""}>
          {notifications.map((notification) => {
            const IconComponent = notification.icon;
            return (
              <button
                key={notification.id}
                onClick={() => {
                  router.push(notification.link);
                  if (inSheet) setIsSheetOpen(false);
                }}
                className={cn(
                  "px-4 py-3 border-b hover:bg-sunshine-50 cursor-pointer w-full",
                  notification.unread && "bg-sunshine-50",
                  inSheet && "border rounded-lg"
                )}
              >
                <div className="flex items-start space-x-3">
                  <div
                    className={cn(
                      "p-2 rounded-full text-white flex-shrink-0",
                      notification.color
                    )}
                  >
                    <IconComponent className="size-4" />
                  </div>
                  <div className="flex-1 min-w-0 text-start">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {notification.title}
                      </p>
                      {notification.unread && (
                        <div className="size-2 bg-sunshine-500 rounded-full flex-shrink-0 ml-2"></div>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {notification.time}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    );
  };

  const notificationIcon = (
    <div className="relative">
      <Bell className="size-5 md:size-6 text-gray-900" />
      {unreadCount > 0 && (
        <div
          className={cn(
            "absolute bg-rose-500 text-white text-[10px] font-medium h-5 min-w-5 px-1 rounded-full flex items-center justify-center",
            "-top-2 -right-2 border-2 border-white md:border-sunshine"
          )}
        >
          {unreadCount > 9 ? "9+" : unreadCount}
        </div>
      )}
    </div>
  );

  // Mobile View: Full Screen Dialog (Sheet)
  if (isMobile) {
    return (
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="text-sm size-10">
            {notificationIcon}
          </Button>
        </SheetTrigger>
        <SheetContent
          side="bottom"
          className="h-[90vh] flex flex-col p-0 gap-0"
        >
          <SheetHeader className="p-4 border-b">
            {/* The SheetTitle component is a simple h2, we put our flex container inside it */}
            <SheetTitle>
              {/* FIX: Add right padding (pr-8) to this container to make space for the default close icon */}
              <div className="flex items-center justify-between pr-8">
                <h3 className="font-semibold text-gray-900">
                  {" "}
                  {tl("Pages.notifications.title")}
                </h3>
                <Button
                  variant="blank"
                  size="sm"
                  className="text-xs text-sunshine-800 hover:text-sunshine-900 p-0 h-auto"
                  onClick={handleMarkAllRead}
                  disabled={unreadCount === 0 || markAllReadMutation.isPending}
                >
                  {markAllReadMutation.isPending
                    ? tl("Pages.notifications.markingAsRead")
                    : tl("Pages.notifications.markAllAsRead")}
                </Button>
              </div>
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-hidden">{renderContent(true)}</div>
          <SheetFooter className="p-4 bg-gray-50 border-t">
            <Button
              variant="ghost"
              className="w-full text-sm text-gray-700 hover:text-gray-900 justify-center"
              onClick={() => {
                router.push("/user/notifications");
                setIsSheetOpen(false);
              }}
            >
              {tl("Common.viewAll")}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop View: Hover Card
  return (
    <HoverCard
      openDelay={0}
      closeDelay={100}
      onOpenChange={(s) => {
        setHover(s);
        setNavMenuHovered(s);
      }}
    >
      <HoverCardTrigger asChild>
        <Button variant="ghost" size="icon" className="text-sm size-10">
          {notificationIcon}
        </Button>
      </HoverCardTrigger>
      <HoverCardContent align="end" alignOffset={-40} className="w-96 p-0">
        <div className="bg-white rounded-sm border shadow-lg overflow-hidden">
          <div className="px-4 py-3 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">
                {tl("Pages.notifications.title")}
              </h3>
              <Button
                variant="blank"
                size="sm"
                className="text-xs text-sunshine-800 hover:text-sunshine-900 p-0 h-auto"
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0 || markAllReadMutation.isPending}
              >
                {markAllReadMutation.isPending
                  ? tl("Pages.notifications.markingAsRead")
                  : tl("Pages.notifications.markAllAsRead")}
              </Button>
            </div>
          </div>

          {renderContent()}

          <div className="px-4 py-3 bg-gray-50 border-t">
            <Link href="/user/notifications">
              <Button
                variant="ghost"
                className="w-full text-sm text-gray-700 hover:text-gray-900 justify-center"
              >
                {tl("Common.viewAll")}
              </Button>
            </Link>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
