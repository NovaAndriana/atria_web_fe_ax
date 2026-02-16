import FloatingWhatsAppButton from "@/components/features/FloatingWhatsAppButton";
import BannerOnVisit from "./banner-on-visit/Index";
import CarouselSection from "./sections/CarouselSection/CarouselSection";
import CatalogsSection from "./sections/CatalogsSection/CatalogsSection";
import CategorySection from "./sections/CategorySection";
import FeaturesSection from "./sections/FeaturesSection";
import MiniCarouselSection from "./sections/MiniCarouselSection";
import PromoTabsSection from "./sections/PromoTabsSection";
import RecommendedProductsSection from "./sections/RecommendedProductsSection";
import FlashSaleSection from "./sections/FlashSaleSection/FlashSaleSection";
import { atriaApiClientServer } from "@/lib/api/atria-api-server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

async function getHomeData(endpoint: string, params = "") {
  const res = (await atriaApiClientServer.web.public
    .get(params.length > 0 ? endpoint + params : endpoint)
    .json()) as any;
  return res.data;
}

export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function CarouselSuspense() {
  const carousels = await getHomeData("promo/carousel");

  return <CarouselSection carouselInitial={carousels} />;
}

async function CategorySuspense() {
  const categories = await getHomeData("category/all");

  return <CategorySection categoriesTabInitial={categories} />;
}

async function FeaturesSuspense() {
  const features = await getHomeData("promo/features");

  return <FeaturesSection featuresInitial={features} />;
}

async function MiniCarouselSuspense() {
  const miniCarousels = await getHomeData("promo/mini-carousel");

  return <MiniCarouselSection images={miniCarousels} />;
}

async function BannerOnVisitSuspense() {
  const bannerImages = await getHomeData("promo/pop-up");

  return <BannerOnVisit bannerOnVisitImagesInitial={bannerImages} />;
}

export default function HomeIndex() {
  return (
    <div className="w-full min-h-screen flex flex-col items-center overflow-x-hidden">
      <section
        id="carousel"
        className="w-full flex justify-center bg-sunshine-50/50 md:py-12 md:px-12"
      >
        <div className="w-full max-w-7xl">
          <CarouselSuspense />
        </div>
      </section>

      <section
        id="categories"
        className="w-full flex justify-center py-6 md:py-12 md:px-12"
      >
        <div className="w-full max-w-7xl">
          <Suspense>
            <CategorySuspense />
          </Suspense>
        </div>
      </section>

      <section
        id="features"
        className="w-full flex justify-center py-6 px-5 md:px-12"
      >
        <div className="w-full max-w-7xl">
          <Suspense fallback={<Skeleton className="w-full h-80 rounded" />}>
            <FeaturesSuspense />
          </Suspense>
        </div>
      </section>

      <section id="flash-sale" className="w-full flex justify-center ">
        <FlashSaleSection />
      </section>

      <section
        id="promos-tab"
        className="w-full flex justify-center py-6 md:px-12"
      >
        <div className="w-full max-w-7xl">
          <PromoTabsSection />
        </div>
      </section>

      <section
        id="mini-carousel-banner"
        className="w-full flex justify-center py-6 md:px-12"
      >
        <div className="w-full max-w-7xl">
          <Suspense fallback={<Skeleton className="w-full h-80 rounded" />}>
            <MiniCarouselSuspense />
          </Suspense>
        </div>
      </section>

      <section
        id="catalogs"
        className="w-full flex justify-center py-6 md:px-12"
      >
        <div className="w-full max-w-7xl">
          <CatalogsSection />
        </div>
      </section>

      <section
        id="product-for-you"
        className="w-full flex justify-center py-6 md:py-12 md:px-12"
      >
        <div className="w-full max-w-7xl">
          <RecommendedProductsSection />
        </div>
      </section>

      <BannerOnVisitSuspense />
      <FloatingWhatsAppButton />
    </div>
  );
}
