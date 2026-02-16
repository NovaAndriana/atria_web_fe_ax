"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMediaQuery } from "@uidotdev/usehooks";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import ProductCard from "@/components/pages/products/ProductCard";
import { generateProductsDetailLink } from "@/utils/url";
import Link from "next/link";
import { TProduct } from "@/lib/api/product/product-schema";

const DESKTOP_DIMENSIONS = {
  slideWidth: 200,
  slideGap: 8,
  coverWidth: 300,
  paddingX: 20,
};

const MOBILE_DIMENSIONS = {
  slideWidth: 180,
  slideGap: 8,
  coverWidth: 80,
  paddingX: 16,
};

const DRAG_THRESHOLD = 30;
const ANIMATION_DURATION = 400;

export default function SlickSlider({
  coverImage,
  promoDataId,
  products,
}: {
  coverImage: string;
  promoDataId: string;
  products: TProduct[];
}) {
  const totalItems = products.length;
  const isMobile = !useMediaQuery("(min-width: 768px)");
  const dimensions = isMobile ? MOBILE_DIMENSIONS : DESKTOP_DIMENSIONS;

  const sliderRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

  // Use refs for performance-critical values that don't need re-renders
  const currentIndexRef = useRef(-1);
  const translateXRef = useRef(dimensions.coverWidth + dimensions.paddingX);
  const maxScrollXRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isAnimatingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartTranslateXRef = useRef(0);
  const hasDraggedRef = useRef(false);

  // Only use state for things that need to trigger re-renders
  const [buttonStates, setButtonStates] = useState({
    canGoPrev: false,
    canGoNext: true,
  });
  const [coverOpacity, setCoverOpacity] = useState(1);
  const [isDragging, setIsDragging] = useState(false); // For cursor style only

  // Update button states
  const updateButtonStates = useCallback(() => {
    const canGoPrev =
      translateXRef.current < dimensions.coverWidth + dimensions.paddingX;
    const canGoNext = translateXRef.current > maxScrollXRef.current;

    setButtonStates((prev) => {
      if (prev.canGoPrev !== canGoPrev || prev.canGoNext !== canGoNext) {
        return { canGoPrev, canGoNext };
      }
      return prev;
    });
  }, [dimensions]);

  // Update cover opacity
  const updateCoverOpacity = useCallback(() => {
    const newOpacity = currentIndexRef.current > -1 ? 0 : 1;
    setCoverOpacity((prev) => (prev !== newOpacity ? newOpacity : prev));
  }, []);

  // Calculate boundaries
  const calculateBoundaries = useCallback(() => {
    if (!containerRef.current) return;

    const containerWidth = containerRef.current.offsetWidth;
    const totalSliderContentWidth =
      totalItems * (dimensions.slideWidth + dimensions.slideGap) -
      dimensions.slideGap;

    maxScrollXRef.current = Math.min(
      0,
      -(totalSliderContentWidth - containerWidth + dimensions.paddingX)
    );

    updateButtonStates();
  }, [dimensions, totalItems, updateButtonStates]);

  // Initialize on mount and dimension changes
  useEffect(() => {
    const initialTranslateX = dimensions.coverWidth + dimensions.paddingX;
    currentIndexRef.current = -1;
    translateXRef.current = initialTranslateX;
    isDraggingRef.current = false;
    isAnimatingRef.current = false;

    if (sliderRef.current) {
      sliderRef.current.style.transform = `translateX(${initialTranslateX}px)`;
    }

    calculateBoundaries();
    updateCoverOpacity();
  }, [isMobile, dimensions, calculateBoundaries, updateCoverOpacity]);

  // Resize observer
  useEffect(() => {
    const resizeObserver = new ResizeObserver(calculateBoundaries);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, [calculateBoundaries]);

  // Get target position for a given index
  const getTargetX = useCallback(
    (index: number): number => {
      if (index === -1) {
        return dimensions.coverWidth + dimensions.paddingX;
      }

      const target = -(index * (dimensions.slideWidth + dimensions.slideGap));
      return Math.max(target, maxScrollXRef.current);
    },
    [dimensions]
  );

  // Apply transform to slider
  const setTransform = useCallback((x: number) => {
    if (!sliderRef.current) return;

    translateXRef.current = x;
    sliderRef.current.style.transform = `translateX(${x}px)`;
  }, []);

  // Animate to target position
  const animateTo = useCallback(
    (targetX: number) => {
      if (!sliderRef.current || isAnimatingRef.current) return;

      isAnimatingRef.current = true;

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      const startX = translateXRef.current;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / ANIMATION_DURATION, 1);

        // Easing function (ease-in-out)
        const easeInOut =
          progress < 0.5
            ? 2 * progress * progress
            : -1 + (4 - 2 * progress) * progress;

        const currentX = startX + (targetX - startX) * easeInOut;
        setTransform(currentX);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          isAnimatingRef.current = false;
          animationRef.current = null;
          updateButtonStates();
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    },
    [setTransform, updateButtonStates]
  );

  // Navigation functions
  const goToSlide = useCallback(
    (index: number) => {
      if (isAnimatingRef.current) return;

      const clampedIndex = Math.max(-1, Math.min(index, totalItems - 1));
      const targetX = getTargetX(clampedIndex);

      currentIndexRef.current = clampedIndex;
      updateCoverOpacity();
      animateTo(targetX);
    },
    [totalItems, getTargetX, animateTo, updateCoverOpacity]
  );

  const goNext = useCallback(() => {
    goToSlide(currentIndexRef.current + 1);
  }, [goToSlide]);

  const goPrev = useCallback(() => {
    goToSlide(currentIndexRef.current - 1);
  }, [goToSlide]);

  // Drag handlers
  const handleDragStart = useCallback((clientX: number) => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    isDraggingRef.current = true;
    isAnimatingRef.current = false;
    dragStartXRef.current = clientX;
    dragStartTranslateXRef.current = translateXRef.current;
    hasDraggedRef.current = false;

    setIsDragging(true);
  }, []);

  const handleDragMove = useCallback(
    (clientX: number) => {
      if (!isDraggingRef.current) return;

      const deltaX = clientX - dragStartXRef.current;

      if (Math.abs(deltaX) > 5) {
        hasDraggedRef.current = true;
      }

      let newTranslateX = dragStartTranslateXRef.current + deltaX;

      // Apply elastic bounds
      const maxX = dimensions.coverWidth + dimensions.paddingX;
      const minX = maxScrollXRef.current;

      if (newTranslateX > maxX) {
        const overshoot = newTranslateX - maxX;
        newTranslateX = maxX + overshoot * 0.3;
      } else if (newTranslateX < minX) {
        const overshoot = minX - newTranslateX;
        newTranslateX = minX - overshoot * 0.3;
      }

      setTransform(newTranslateX);
    },
    [dimensions, setTransform]
  );

  const handleDragEnd = useCallback(() => {
    if (!isDraggingRef.current) return;

    isDraggingRef.current = false;
    setIsDragging(false);

    const deltaX = translateXRef.current - dragStartTranslateXRef.current;

    if (Math.abs(deltaX) > DRAG_THRESHOLD) {
      const direction = deltaX > 0 ? -1 : 1;
      const newIndex = currentIndexRef.current + direction;
      goToSlide(newIndex);
    } else {
      // Snap back to current position
      const targetX = getTargetX(currentIndexRef.current);
      animateTo(targetX);
    }

    // Reset hasDragged after delay
    setTimeout(() => {
      hasDraggedRef.current = false;
    }, 100);
  }, [goToSlide, getTargetX, animateTo]);

  // Event handlers
  const handlePointerStart = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      handleDragStart(clientX);
    },
    [handleDragStart]
  );

  // Global event listeners for drag
  useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMove = (e: MouseEvent | TouchEvent) => {
      const clientX =
        e instanceof MouseEvent ? e.clientX : e.touches[0].clientX;
      handleDragMove(clientX);
    };

    const handleGlobalEnd = () => {
      handleDragEnd();
    };

    document.addEventListener("mousemove", handleGlobalMove);
    document.addEventListener("mouseup", handleGlobalEnd);
    document.addEventListener("touchmove", handleGlobalMove, {
      passive: false,
    });
    document.addEventListener("touchend", handleGlobalEnd);

    return () => {
      document.removeEventListener("mousemove", handleGlobalMove);
      document.removeEventListener("mouseup", handleGlobalEnd);
      document.removeEventListener("touchmove", handleGlobalMove);
      document.removeEventListener("touchend", handleGlobalEnd);
    };
  }, [isDragging, handleDragMove, handleDragEnd]);

  // Handle card clicks to prevent interaction during drag
  const handleCardClick = useCallback((e: React.MouseEvent) => {
    if (hasDraggedRef.current || isDraggingRef.current) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }, []);

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className="relative w-full h-[430px] flex items-center overflow-hidden select-none"
        style={{ cursor: isDragging ? "grabbing" : "grab" }}
      >
        {/* Cover Image */}
        <Link href={`/promo-detail/${promoDataId}`}>
          <div
            id="cover-image"
            className="h-full relative overflow-hidden flex-shrink-0 flex items-center justify-center rounded-r-md transition-all duration-500 ease-in-out"
            style={{
              opacity: coverOpacity,
              transform: `scale(${coverOpacity === 0 ? 0.9 : 1})`,
              width: "300px",
            }}
          >
            <Image
              src={coverImage}
              width={dimensions.coverWidth}
              height={400}
              alt="Cover"
              className="object-contain size-full"
            />
          </div>
        </Link>

        {/* Slider Content */}
        <div
          ref={sliderRef}
          className="flex absolute top-1/2 -translate-y-1/2 z-10"
          style={{ transform: `translateX(${translateXRef.current}px)` }}
          onMouseDown={handlePointerStart}
          onTouchStart={handlePointerStart}
        >
          <div
            className="flex"
            style={{
              gap: `${dimensions.slideGap}px`,
              paddingLeft: `${dimensions.paddingX}px`,
              paddingRight: `${dimensions.paddingX}px`,
            }}
          >
            {products.map((product) => {
              const key = product.mp_product_id || product.mp_product_sku;
              const linkTo = generateProductsDetailLink({
                name: product.mp_product_name,
                storeNo: product.mp_product_store_no,
                sku: product.mp_product_sku,
              });

              return (
                <div
                  key={key}
                  style={{ width: `${dimensions.slideWidth}px` }}
                  className="flex-shrink-0"
                  onClick={handleCardClick}
                >
                  <ProductCard
                    isReseller={true}
                    product={product}
                    linkTo={linkTo}
                    isCompact
                    isPromoDetail
                    className="w-full shadow-md"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="absolute top-0 right-0 p-4 space-x-2 z-20">
          <Button
            onClick={goPrev}
            disabled={!buttonStates.canGoPrev || isAnimatingRef.current}
            className="bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            aria-label="Previous slide"
            size="icon"
          >
            <ChevronLeft size={24} className="text-gray-800" />
          </Button>
          <Button
            onClick={goNext}
            disabled={!buttonStates.canGoNext || isAnimatingRef.current}
            className="bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            aria-label="Next slide"
            size="icon"
          >
            <ChevronRight size={24} className="text-gray-800" />
          </Button>
        </div>
      </div>
    </div>
  );
}
