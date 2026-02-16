import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  output: "standalone",
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self'",
          },
        ],
      },
    ];
  },
  images: {
    qualities: [25, 50, 75, 80],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "d19d2c4actrsnf.cloudfront.net",
      },
      {
        protocol: "https",
        hostname: "global-cdn.shipper.id",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "highpointoffice.com",
      },
      {
        protocol: "https",
        hostname: "maps.googleapis.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "app.atria.co.id",
      },
      {
        protocol: "https",
        hostname: "atria-icon.s3.ap-southeast-2.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "atriaimagebucket.s3.ap-southeast-2.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "atria.co.id",
      },
      {
        protocol: "https",
        hostname: "img.atriafurnishing.co.id",
      },
      {
        protocol: "https",
        hostname: "via.placeholder.com",
      },
      {
        protocol: "https",
        hostname: "catursentosaberhasil.sharepoint.com",
      },
      {
        protocol: "https",
        hostname: "imgcsb.atriafurnishing.co.id",
      },
    ],
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
