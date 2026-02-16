"use client";

import { TAllCarouselResponse } from "@/lib/api/carousel/carousel-schema";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";

interface ImageSliderProps {
  images: TAllCarouselResponse;
}

export default function ImageSlider({ images }: ImageSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!images || images.length <= 1 || isHovered) {
      return;
    }

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }, 3000);

    return () => clearInterval(interval);
  }, [isHovered, images]);

  const goToSlide = (index: number) => setCurrentIndex(index);
  const goToPrevious = () =>
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  const goToNext = () =>
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));

  if (!images || images.length === 0) {
    return (
      <div className="relative w-full md:rounded-sm overflow-hidden md:shadow-2xl group aspect-[23/16] md:aspect-[8/3.5] bg-gray-200 flex items-center justify-center">
        <p className="text-black text-center font-medium">No image Available</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative w-full md:rounded-sm overflow-hidden md:shadow-2xl group aspect-[23/16] md:aspect-[8/3.5]"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className="flex h-full transition-transform duration-[600ms] ease-in-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {images.map((image, index) => {
          if (!image.mobile || !image.desktop) {
            return (
              <div
                key={index}
                className="relative h-full w-full flex-shrink-0 bg-gray-200 flex items-center justify-center"
              >
                <p className="text-black text-center font-medium">
                  No image Available
                </p>
              </div>
            );
          }

          const imageContent = (
            <>
              <Image
                src={image.mobile}
                alt={`Carousel image ${index + 1}`}
                className="w-full h-full object-cover object-center md:hidden"
                sizes="100vw"
                fill
                quality={75}
                priority={index === 0}
              />
              <Image
                src={image.desktop}
                alt={`Carousel image ${index + 1}`}
                className="w-full h-full object-cover object-center hidden md:block"
                sizes="90vw"
                fill
                quality={80}
                priority={index === 0}
              />
            </>
          );

          return image.isClickable ? (
            <Link
              key={index}
              href={`/promo-detail/${image.uuid}`}
              className="relative h-full w-full flex-shrink-0"
            >
              {imageContent}
            </Link>
          ) : (
            <div key={index} className="relative h-full w-full flex-shrink-0">
              {imageContent}
            </div>
          );
        })}
      </div>

      <Button
        variant="blank"
        onClick={goToPrevious}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/30 transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110"
      >
        <svg
          className="w-6 h-6"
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
        onClick={goToNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/30 transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110"
      >
        <svg
          className="w-6 h-6"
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

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-3">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`transition-all duration-300 rounded-full ${
              index === currentIndex
                ? "w-8 h-2 bg-white"
                : "w-2 h-2 bg-white/50 hover:bg-white/70"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
