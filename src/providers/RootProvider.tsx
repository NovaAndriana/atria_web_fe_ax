"use client";

import { PropsWithChildren, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import ComponentsProvider from "./ComponentsProvider";
import { GuestSessionProvider } from "./GuestSessionProvider";
import { NextIntlClientProvider } from "next-intl";
import AuthProvider from "./AuthProvider";

export default function RootProvider({
  children,
  messages,
  locale,
}: PropsWithChildren<{ messages: any; locale: string }>) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={messages}
      timeZone="Asia/Jakarta"
    >
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <GuestSessionProvider>
            <AuthProvider>
              <ComponentsProvider>{children}</ComponentsProvider>
            </AuthProvider>
          </GuestSessionProvider>
        </SessionProvider>
      </QueryClientProvider>
    </NextIntlClientProvider>
  );
}
