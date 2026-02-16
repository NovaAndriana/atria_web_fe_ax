"use client";

import { PropsWithChildren, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";

export default function AuthProvider({ children }: PropsWithChildren) {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (session?.expires) {
      const expirationTime = new Date(session.expires).getTime();

      const currentTime = new Date().getTime();

      if (currentTime >= expirationTime) {
        signOut({ callbackUrl: "/login" });
        return;
      }

      const timeUntilExpiration = expirationTime - currentTime;
      const logoutTimer = setTimeout(() => {
        signOut({ callbackUrl: "/login" });
      }, timeUntilExpiration);

      return () => clearTimeout(logoutTimer);
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return <>{children}</>;
}
