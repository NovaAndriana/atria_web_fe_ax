"use client";

import { nanoid } from "nanoid";

const DEVICE_ID_KEY = "atria_device_id";

export const getDeviceId = (): string => {
  if (typeof window === "undefined") {
    console.error("getDeviceId was called on the server.");
    return "";
  }

  let deviceId = localStorage.getItem(DEVICE_ID_KEY);

  if (!deviceId) {
    deviceId = `DEVICE_${nanoid()}`;
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }

  return deviceId;
};
