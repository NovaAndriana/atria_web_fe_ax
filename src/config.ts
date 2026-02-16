export const PORT = process.env.PORT || 3000;
export const HOST = process.env.NEXT_PUBLIC_ATRIA_FRONTEND_URL
  ? `https://${process.env.NEXT_PUBLIC_ATRIA_FRONTEND_URL}`
  : `http://localhost:${PORT}`;

export const WHATSAPP_NUMBER = "+628179906696";

export const CLOUDFRONT_DOMAIN = "https://d19d2c4actrsnf.cloudfront.net";
