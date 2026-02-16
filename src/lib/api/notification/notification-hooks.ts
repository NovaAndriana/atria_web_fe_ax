"use client";

import { useState, useEffect } from "react";
import { atriaApiClient } from "../atria-api-client";

const sendSubscriptionToServer = async (
  subscription: PushSubscription,
  userId: string
): Promise<void> => {
  try {
    const response = await atriaApiClient.web.post("notification/subscribe", {
      json: { subscription, userId },
    });

    if (!response.ok) {
      throw new Error("Failed to send push subscription to the server.");
    }
    // console.log("✅ Successfully sent push subscription to server.");
  } catch (error) {
    console.error("❌ Error sending push subscription to server: ", error);
  }
};

export const useInitPushNotifications = (userId?: string) => {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [permission, setPermission] = useState<NotificationPermission>(
    Notification.permission
  );

  useEffect(() => {
    async function init() {
      if (!userId) {
        setIsLoading(false);
        return;
      }
      if (!("Notification" in window)) {
        console.warn("This browser does not support notifications.");
        setIsLoading(false);
        return;
      }

      let result = permission;
      if (result === "default") {
        result = await Notification.requestPermission();
        setPermission(result);
      }

      if (result !== "granted") {
        console.warn("Notifications permission denied.");
        setIsLoading(false);
        return;
      }

      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });

        let subscription = await registration.pushManager.getSubscription();

        if (!subscription) {
          const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
          if (!vapidPublicKey) {
            setIsLoading(false);
            return;
          }

          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: vapidPublicKey,
          });
        }

        if (subscription) {
          await sendSubscriptionToServer(subscription, userId);
          setIsSubscribed(true);
        }
      } catch (error) {
        console.error("❌ Failed to initialize push notifications:", error);
      }

      setIsLoading(false);
    }

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return {
    isSubscribed,
    isLoading,
    permission,
  };
};
