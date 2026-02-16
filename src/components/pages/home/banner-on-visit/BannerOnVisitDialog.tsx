"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function BannerOnVisitDialog({
  bannerOnVisitImagesInitial,
}: {
  bannerOnVisitImagesInitial: {
    isClickable: boolean;
    image: string;
    id: string;
  }[];
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const router = useRouter();
  useEffect(() => {
    if (!isOpen || bannerOnVisitImagesInitial.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerOnVisitImagesInitial.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [isOpen, bannerOnVisitImagesInitial.length]);

  // useEffect(() => {
  //   const now = new Date();
  //   const twoHoursInMs = 2 * 60 * 60 * 1000;

  //   if (bannerState.lastClosed) {
  //     const lastClosedTime = new Date(bannerState.lastClosed).getTime();
  //     if (now.getTime() - lastClosedTime < twoHoursInMs) {
  //       return;
  //     }
  //   }

  //   setIsOpen(true);
  // }, [bannerState]);

  const handleClose = () => {
    setIsOpen(false);
    // setBannerState({
    //   lastClosed: new Date().toISOString(),
    // });
  };

  const handleClick = () => {
    router.push(`/promo-detail/${bannerOnVisitImagesInitial[currentSlide].id}`);
  };
  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) =>
      prev === 0 ? bannerOnVisitImagesInitial.length - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % bannerOnVisitImagesInitial.length);
  };

  if (!bannerOnVisitImagesInitial.length) return null;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
        setIsOpen(open);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="w-[calc(100%-3rem)] md:w-[485px] aspect-square p-0 rounded-none border-none"
      >
        <VisuallyHidden>
          <DialogTitle>Promotional Banner Slideshow</DialogTitle>
        </VisuallyHidden>

        <div className="relative">
          <button
            disabled={!bannerOnVisitImagesInitial[currentSlide].isClickable}
            onClick={handleClick}
            className="w-full"
          >
            <Image
              src={bannerOnVisitImagesInitial[currentSlide].image || ""}
              alt={`Promotional banner ${currentSlide + 1} of ${
                bannerOnVisitImagesInitial.length
              }`}
              width={485}
              height={485}
              className="w-full h-auto object-cover transition-opacity duration-300"
              key={currentSlide}
              quality={75}
              priority
            />
          </button>

          <button
            onClick={handleClose}
            className="absolute -top-4 -right-4 w-8 h-8 rounded-full text-white flex bg-red-500 items-center justify-center hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 z-10"
            aria-label="Close banner"
          >
            <X className="w-4 h-4" />
          </button>

          {bannerOnVisitImagesInitial.length > 1 && (
            <>
              <button
                onClick={goToPrevious}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 size-10 rounded-full bg-gray-800 text-white flex items-center justify-center hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 z-10"
                aria-label="Previous image"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              <button
                onClick={goToNext}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 size-10 rounded-full bg-gray-800 text-white flex items-center justify-center hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 z-10"
                aria-label="Next image"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </>
          )}

          {bannerOnVisitImagesInitial.length > 1 && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
              {bannerOnVisitImagesInitial.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                    index === currentSlide
                      ? "bg-white"
                      : "bg-gray-400 hover:bg-gray-200"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
