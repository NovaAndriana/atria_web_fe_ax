export type ApiNotification = {
  userId: number;
  createdAt: string;
  type: string;
  title: string;
  message: string;
  cta_link: string;
  is_read: boolean;
};
