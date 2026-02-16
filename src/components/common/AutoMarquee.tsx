import React, { useState, useRef, useEffect, CSSProperties } from "react";
import { clsx } from "clsx";

interface AutoMarqueeProps {
  children: React.ReactNode;
  speed?: number;
  className?: string;
  pauseOnHover?: boolean;
  enabled?: boolean;
  enableOnGroupHover?: boolean;
  gap?: string;
}

const AutoMarquee: React.FC<AutoMarqueeProps> = ({
  children,
  speed = 1,
  className,
  pauseOnHover = true,
  enabled,
  enableOnGroupHover = false,
  gap = "1rem",
}) => {
  const [isOverflowing, setIsOverflowing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (enabled !== undefined || enableOnGroupHover) return;

    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const observer = new ResizeObserver(() => {
      setIsOverflowing(content.scrollWidth > container.offsetWidth);
    });
    observer.observe(container);
    observer.observe(content);

    return () => observer.disconnect();
  }, [children, enabled, enableOnGroupHover]);

  const getDuration = () => {
    if (contentRef.current) {
      const contentWidth = contentRef.current.offsetWidth;
      const pixelsPerSecond = speed * 50;
      const duration = contentWidth / pixelsPerSecond;
      return `${Math.max(duration, 0.1)}s`;
    }
    return "8s";
  };

  const isContinuouslyAnimating =
    enabled === true ||
    (enabled === undefined && !enableOnGroupHover && isOverflowing);

  const isHoverTriggered = enabled === undefined && enableOnGroupHover;
  const shouldAnimate = isContinuouslyAnimating || isHoverTriggered;

  const maskClass =
    "[mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)]";

  return (
    <div
      ref={containerRef}
      className={clsx(
        "relative w-full overflow-hidden flex",
        {
          [maskClass]: isContinuouslyAnimating,
          [`group-hover:${maskClass}`]: isHoverTriggered,
        },
        className
      )}
      style={
        shouldAnimate
          ? ({
              "--duration": getDuration(),
              "--gap": gap,
              gap: gap,
            } as CSSProperties)
          : {}
      }
    >
      <div
        ref={contentRef}
        className={clsx("flex-shrink-0 min-w-full", {
          "animate-marquee": isContinuouslyAnimating,
          "group-hover:animate-marquee": isHoverTriggered,
          "group-hover:[animation-play-state:paused]":
            isContinuouslyAnimating && pauseOnHover,
        })}
      >
        {children}
      </div>

      <div
        className={clsx("flex-shrink-0 min-w-full", {
          "animate-marquee": isContinuouslyAnimating,
          "group-hover:animate-marquee": isHoverTriggered,
          "group-hover:[animation-play-state:paused]":
            isContinuouslyAnimating && pauseOnHover,
        })}
        aria-hidden="true"
      >
        {children}
      </div>
    </div>
  );
};

export default AutoMarquee;
