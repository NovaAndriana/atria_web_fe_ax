import "server-only";

import ky, { type KyInstance } from "ky";
import { auth } from "../auth/options";

interface AtriaApiConfig {
  baseURL: string;
  timeout?: number;
}

interface Session {
  accessToken?: string;
  expires?: string;
}

interface AtriaApiClient extends KyInstance {
  public: KyInstance;
}

const createAtriaApiClient = (config: AtriaApiConfig): AtriaApiClient => {
  if (!config.baseURL) {
    console.error("Base URL is not defined");
    throw new Error("Base URL is required for Atria API client");
  }

  const instance = ky.create({
    prefixUrl: config.baseURL,
    timeout: config.timeout ?? 10000,
    hooks: {
      beforeRequest: [
        async (request) => {
          try {
            const session = (await auth()) as Session | null;

            if (session?.accessToken && session.expires) {
              const isTokenExpired = new Date(session.expires) < new Date();
              if (!isTokenExpired) {
                request.headers.set(
                  "Authorization",
                  `Bearer ${session.accessToken}`
                );
              } else {
                console.warn(
                  "Access token expired, skipping authorization header"
                );
              }
            }
          } catch (error) {
            console.error("Failed to retrieve session", error);
          }
        },
      ],
    },
  }) as AtriaApiClient;

  const publicInstance = ky.create({
    prefixUrl: config.baseURL,
    timeout: config.timeout ?? 10000,
  });

  instance.public = publicInstance;

  return instance;
};

export interface AtriaApiClientsServer {
  promo: AtriaApiClient;
  web: AtriaApiClient;
}

export const atriaApiClientServer = {
  web: createAtriaApiClient({
    baseURL: process.env.NEXT_PUBLIC_ATRIA_BACKEND_URL || "",
    timeout: 15000,
  }),
};
