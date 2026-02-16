import { atriaApiClient } from "../atria-api-client";
import { ApiNotification } from "./notification-schema";

export const getAllNotification = async (
  userId: string
): Promise<ApiNotification[]> => {
  const res = (await atriaApiClient.web.public
    .get(`notification/${userId}`)
    .json()) as any;

  return res.data;
};

export const markAllAsReadNotification = async (userId: string) => {
  const res = (await atriaApiClient.web
    .post(`notification/${userId}/mark-all-read`, {
      method: "POST",
    })
    .json()) as any;
  return res.data;
};
