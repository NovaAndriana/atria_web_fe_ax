"use client";

import dynamic from "next/dynamic";

const BannerOnVisit = dynamic(() => import("./BannerOnVisitDialog"), {
  ssr: false,
});

export default BannerOnVisit;
