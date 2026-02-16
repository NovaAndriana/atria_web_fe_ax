"use client";

import ky, { KyInstance, Hooks } from "ky";
import { getSession } from "next-auth/react";

interface AtriaApiConfig {
  baseURL: string;
  timeout?: number;
}

interface Session {
  access_token?: string;
  expires?: string;
}

export interface AtriaApiClient extends KyInstance {
  public: KyInstance;
}

const createAtriaApiClient = (config: AtriaApiConfig): AtriaApiClient => {
  let instanceSession: Session | null = null;

  const getSessionForInstance = async () => {
    if (
      instanceSession?.expires &&
      Date.now() < Date.parse(instanceSession.expires)
    ) {
      return instanceSession;
    }

    const newSession = (await getSession()) as any;
    instanceSession = newSession;
    return newSession;
  };

  const hooks: Hooks = {
    beforeRequest: [
      async (request) => {
        const session = await getSessionForInstance();

        if (session?.accessToken) {
          request.headers.set("Authorization", `Bearer ${session.accessToken}`);
        }
      },
    ],
    afterResponse: [
      async (request, options, response) => {
        if (response.status === 401) {
          instanceSession = null;
          console.warn("Unauthorized request. Session cleared.");
        }
      },
    ],
  };

  const authenticatedInstance = ky.extend({
    prefixUrl: config.baseURL,
    timeout: config.timeout || 60000, // Increased from 20000 to 60000 (60 seconds)
    hooks,
  });

  const publicInstance = ky.create({
    prefixUrl: config.baseURL,
    timeout: config.timeout || 60000, // Increased from 20000 to 60000 (60 seconds)
  });

  const instance = authenticatedInstance as AtriaApiClient;
  instance.public = publicInstance;

  return instance;
};

export const atriaApiClient = {
  web: createAtriaApiClient({
    baseURL: process.env.NEXT_PUBLIC_ATRIA_BACKEND_URL || "",
  }),
};
