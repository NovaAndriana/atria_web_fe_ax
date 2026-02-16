/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
import { ReactNode } from "react";
import { Geist_Mono, Noto_Sans } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import RootProvider from "@/providers/RootProvider";
import { Metadata } from "next";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import Script from "next/script";
import { GoogleTagManager } from '@next/third-parties/google'
import FacebookPixel from "../components/metadata/FacebookPixel";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
});

type Props = {
  children: ReactNode;
};

export const generateMetadata = async (): Promise<Metadata> => {
  const tl = await getTranslations();
  return {
    title: tl("Website.title"),
    description:
      "Temukan furnitur premium dengan Atria E-Commerce. Ubah rumah atau kantor Anda dengan furnitur berkualitas tinggi dan bergaya yang tersedia untuk pembelian online. Dapatkan penawaran terbaik untuk desain eksklusif dan pilihan furnitur yang dapat disesuaikan dengan kebutuhan Anda.",
    keywords: [
      "Atria Furnitur",
      "Belanja furnitur",
      "Furnitur premium",
      "Toko furnitur online",
      "Dekorasi rumah",
      "Furnitur kantor",
      "Furnitur custom",
      "Desain interior",
      "Beli furnitur online",
      "E-commerce",
    ],
    creator: "Atria Furnitur",
  };
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: Props) {
  const locale = await getLocale();
  const messages = await getMessages();
  return (
    <html lang={locale}>
      <head>
        <link rel="icon" href="/assets/favicon.png" type="image/png" />
        <link
          rel="preconnect"
          href="https://d19d2c4actrsnf.cloudfront.net"
        ></link>
        {/* {process.env.NODE_ENV === "development" && (
          <script
            crossOrigin="anonymous"
            src="//unpkg.com/react-scan/dist/auto.global.js"
          ></script>
        )} */}
      </head>
      <body
        className={`${geistMono.variable} ${notoSans.variable} antialiased`}
      >
        <GoogleTagManager gtmId="GTM-KB3LSZD" />
        <RootProvider messages={messages} locale={locale}>
          {children}
        </RootProvider>
        <FacebookPixel />
        <GoogleAnalytics gaId="G-GRLN9SBD3X" />
        <Script id="fb-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1104582895116827');
            fbq('track', 'PageView');
          `}
        </Script>

        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1104582895116827&ev=PageView&noscript=1"
          />
        </noscript>
      </body>
    </html>
  );
}
