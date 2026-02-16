"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getDeviceId } from "@/utils/device";
import {
  useInitializeGuestSession,
  useGuestInfo,
  TGuestInfo,
} from "@/lib/api/user/user-hooks";
import { useSession } from "next-auth/react";

interface GuestSessionContextType {
  isInitializing: boolean;
  hasInitialized: boolean;
  guestInfo?: TGuestInfo;
  isGuestInfoLoading: boolean;
}

const GuestSessionContext = createContext<GuestSessionContextType | undefined>(
  undefined
);

export const GuestSessionProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const {
    mutate: initialize,
    isPending: isInitializing,
    isSuccess: initSuccess,
    isError: initError,
  } = useInitializeGuestSession();
  const { data: userSession, status } = useSession();

  const [hasAttemptedInit, setHasAttemptedInit] = useState(false);

  const hasInitialized = initSuccess || initError;

  const { data: guestInfo, isLoading: isGuestInfoLoading } = useGuestInfo({
    enabled: initSuccess,
  });

  useEffect(() => {
    if (hasAttemptedInit || userSession || status === "loading") return;

    const deviceId = getDeviceId();
    if (deviceId) {
      initialize(deviceId);
      setHasAttemptedInit(true);
    }
  }, [initialize, hasAttemptedInit, userSession, status]);

  const value = {
    isInitializing,
    hasInitialized,
    guestInfo,
    isGuestInfoLoading,
  };

  return (
    <GuestSessionContext.Provider value={value}>
      {children}
    </GuestSessionContext.Provider>
  );
};

export const useGuestSession = (): GuestSessionContextType => {
  const context = useContext(GuestSessionContext);
  if (context === undefined) {
    throw new Error(
      "useGuestSession must be used within a GuestSessionProvider"
    );
  }
  return context;
};
