import { useCallback, useEffect, useRef } from "react";

type ObserverOptions = {
  root?: Element | null;
  rootMargin?: string;
  threshold?: number | number[];
};

export function useIntersection(
  onIntersect: () => void,
  options?: ObserverOptions,
  enabled: boolean = true
) {
  const targetRef = useRef<HTMLDivElement | null>(null);

  const memoizedOnIntersect = useCallback(onIntersect, [onIntersect]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (firstEntry && firstEntry.isIntersecting) {
          memoizedOnIntersect();
        }
      },
      { ...options }
    );

    const currentTarget = targetRef.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [targetRef, memoizedOnIntersect, options, enabled]);

  return targetRef;
}
