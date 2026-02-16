import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { generateCloudfrontUrl } from "@/utils/url";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface ImageGalleryProps {
  images: string[];
  productName: string;
  discountPercentage?: number;
}

export default function ImageGallery({
  images,
  productName,
  discountPercentage,
}: ImageGalleryProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const filmstripRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const currentX = useRef(0);
  const dragOffset = useRef(0);
  const [errorImages, setErrorImages] = useState<number[]>([]);
  const [errorTinyImages, setErrorTinyImages] = useState<number[]>([]);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const updateTransform = () => {
    if (filmstripRef.current) {
      const translateX =
        -currentImageIndex * 100 +
        (dragOffset.current / (containerRef.current?.offsetWidth || 1)) * 100;
      filmstripRef.current.style.transform = `translateX(${translateX}%)`;
    }
  };

  const handleDragStart = (clientX: number) => {
    isDragging.current = true;
    startX.current = clientX;
    dragOffset.current = 0;
    if (filmstripRef.current) {
      filmstripRef.current.style.transition = "none";
    }
  };

  const handleDragMove = (clientX: number) => {
    if (!isDragging.current) return;

    currentX.current = clientX;
    dragOffset.current = clientX - startX.current;
    updateTransform();
  };

  const handleDragEnd = () => {
    if (!isDragging.current) return;

    isDragging.current = false;
    const diff = currentX.current - startX.current;
    const threshold = 50;

    if (filmstripRef.current) {
      filmstripRef.current.style.transition = "transform 300ms ease-out";
    }

    if (Math.abs(diff) > threshold) {
      if (diff > 0 && currentImageIndex > 0) {
        prevImage();
      } else if (diff < 0 && currentImageIndex < images.length - 1) {
        nextImage();
      }
    }

    dragOffset.current = 0;
    updateTransform();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    handleDragStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    handleDragMove(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    handleDragEnd();
  };

  useEffect(() => {
    updateTransform();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentImageIndex]);

  if (!images || images.length === 0) {
    return (
      <div className="aspect-square bg-gray-100 md:rounded-sm flex items-center justify-center text-gray-500 border border-gray-200">
        No Image Available
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="relative h-80 md:h-auto md:aspect-square bg-gray-50 md:rounded-sm overflow-hidden group border border-gray-200 md:cursor-default"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ touchAction: "pan-y pinch-zoom" }} // Allow vertical scroll but capture horizontal
      >
        <div
          ref={filmstripRef}
          className="flex h-full transition-transform duration-300 ease-out"
        >
          {images.map((src, index) => (
            <div key={index} className="relative flex-shrink-0 w-full h-full">
              <Image
                src={
                  errorImages.includes(index)
                    ? generateCloudfrontUrl(
                        "/web-assets/images/No-Image-Placeholder.png"
                      )
                    : src
                }
                alt={`${productName} - Image ${index + 1}`}
                fill
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-contain pointer-events-none select-none"
                priority={index === 0}
                onError={() => {
                  setErrorImages((prev) => [...prev, index]);
                }}
              />
            </div>
          ))}
        </div>

        {images.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white/90 backdrop-blur-sm rounded-sm h-8 w-8
                         opacity-70 md:opacity-0 group-hover:opacity-100 transition-opacity z-10"
              onClick={prevImage}
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white/90 backdrop-blur-sm rounded-sm h-8 w-8
                         opacity-70 md:opacity-0 group-hover:opacity-100 transition-opacity z-10"
              onClick={nextImage}
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}

        {discountPercentage && discountPercentage > 0 && (
          <Badge
            variant="destructive"
            className="absolute top-3 left-3 text-xs rounded-sm z-10"
          >
            {discountPercentage}% OFF
          </Badge>
        )}

        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-2 md:hidden">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`w-2 h-2 rounded-full transition-all duration-200 ${
                  currentImageIndex === index
                    ? "bg-white shadow-lg"
                    : "bg-white/50"
                }`}
                aria-label={`Go to image ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="hidden md:grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`relative aspect-square rounded-sm overflow-hidden border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
                ${
                  currentImageIndex === index
                    ? "border-blue-500 scale-105"
                    : "border-gray-200 hover:border-gray-400"
                }`}
              aria-label={`View image ${index + 1} of ${productName}`}
            >
              <Image
                src={
                  errorTinyImages.includes(index)
                    ? generateCloudfrontUrl(
                        "/web-assets/images/No-Image-Placeholder.png"
                      )
                    : image
                }
                alt={`${productName} thumbnail ${index + 1}`}
                fill
                sizes="10vw"
                className="object-cover"
                onError={() => {
                  setErrorTinyImages((prev) => [...prev, index]);
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
