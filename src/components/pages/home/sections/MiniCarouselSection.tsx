"use client";

import { Button } from "@/components/ui/button";
import { generateCloudfrontUrl } from "@/utils/url";
import Image from "next/image";
import { useState, useEffect } from "react";

const PLACEHOLDER_IMAGE = generateCloudfrontUrl(
  "/web-assets/images/No-Image-Placeholder.png"
);

export default function MiniCarouselSection({
  images: initialImages,
}: {
  images: { mpd_banner_image_url: string; mpd_mobile_image_url: string }[];
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Fallback to placeholder if the URL is empty or null
  const sanitizedImages = initialImages.map((img) => ({
    mpd_banner_image_url: img.mpd_banner_image_url || PLACEHOLDER_IMAGE,
    mpd_mobile_image_url: img.mpd_mobile_image_url || PLACEHOLDER_IMAGE,
  }));

  const [imageSources, setImageSources] = useState({
    desktop: sanitizedImages.map((i) => i.mpd_banner_image_url),
    mobile: sanitizedImages.map((i) => i.mpd_mobile_image_url),
  });

  useEffect(() => {
    if (imageSources.desktop.length <= 1) return;

    let interval: NodeJS.Timeout;
    if (!isHovered) {
      interval = setInterval(() => {
        setCurrentIndex((prev) =>
          prev === imageSources.desktop.length - 1 ? 0 : prev + 1
        );
      }, 3000);
    }

    return () => clearInterval(interval);
  }, [isHovered, imageSources.desktop]);

  const handleImageError = (index: number, type: "desktop" | "mobile") => {
    setImageSources((prevSources) => {
      const newSources = [...prevSources[type]];
      if (newSources[index] !== PLACEHOLDER_IMAGE) {
        newSources[index] = PLACEHOLDER_IMAGE;
        return { ...prevSources, [type]: newSources };
      }
      return prevSources;
    });
  };

  const goToSlide = (index: number) => setCurrentIndex(index);
  const goToPrevious = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide
      ? imageSources.desktop.length - 1
      : currentIndex - 1;
    setCurrentIndex(newIndex);
  };
  const goToNext = () => {
    const isLastSlide = currentIndex === imageSources.desktop.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  if (!imageSources.desktop.length) {
    return (
      <div className="flex items-center justify-center h-48 md:h-96 bg-gray-100 rounded-sm">
        <p className="text-gray-500">No images to display</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div
        className="relative w-full aspect-[21/9] md:aspect-auto md:h-[145px] md:rounded-sm overflow-hidden group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative w-full h-full">
          {/* Desktop Images */}
          <div className="hidden md:block">
            {imageSources.desktop.map((image, index) => (
              <div
                key={`desktop-${index}`}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  index === currentIndex ? "opacity-100" : "opacity-0"
                }`}
              >
                <Image
                  src={image}
                  alt={`Carousel image ${index + 1}`}
                  className="w-full h-full object-contain"
                  fill
                  sizes="90vw"
                  priority={index === 0} // Prioritize only the first image
                  onError={() => handleImageError(index, "desktop")}
                />
              </div>
            ))}
          </div>

          {/* Mobile Images */}
          <div className="block md:hidden">
            {imageSources.mobile.map((image, index) => (
              <div
                key={`mobile-${index}`}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  index === currentIndex ? "opacity-100" : "opacity-0"
                }`}
              >
                <Image
                  src={image}
                  alt={`Carousel image ${index + 1}`}
                  className="w-full h-full object-contain"
                  fill
                  sizes="90vw"
                  priority={index === 0} // Prioritize only the first image
                  onError={() => handleImageError(index, "mobile")}
                />
              </div>
            ))}
          </div>
        </div>

        {imageSources.desktop.length > 1 && (
          <>
            <Button
              variant="blank"
              size="icon"
              onClick={goToPrevious}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/25 backdrop-blur-sm rounded-full text-white hover:bg-black/40 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Button>
            <Button
              variant="blank"
              size="icon"
              onClick={goToNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/25 backdrop-blur-sm rounded-full text-white hover:bg-black/40 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
              {imageSources.desktop.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`transition-all duration-300 rounded-full ${
                    index === currentIndex
                      ? "w-6 h-2 bg-white"
                      : "w-2 h-2 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
