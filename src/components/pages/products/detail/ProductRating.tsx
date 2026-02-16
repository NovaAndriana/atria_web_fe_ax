import { StarIcon } from "lucide-react";

interface ProductRatingProps {
  rating: number;
  totalReviews?: number;
  size?: "sm" | "md" | "lg";
}

export default function ProductRating({
  rating,
  totalReviews,
  size = "md",
}: ProductRatingProps) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.4;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  const starSizeClass =
    size === "sm" ? "w-3.5 h-3.5" : size === "lg" ? "w-5 h-5" : "w-4 h-4";
  const textSizeClass =
    size === "sm" ? "text-xs" : size === "lg" ? "text-base" : "text-sm";

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center">
        {[...Array(fullStars)].map((_, i) => (
          <StarIcon
            key={`full-${i}`}
            className={`${starSizeClass} fill-yellow-400 text-yellow-400`}
          />
        ))}
        {hasHalfStar && (
          <div className={`relative ${starSizeClass}`}>
            <StarIcon className={`${starSizeClass} text-muted-foreground/30`} />
            <StarIcon
              className={`${starSizeClass} fill-yellow-400 text-yellow-400 absolute top-0 left-0`}
              style={{ clipPath: "inset(0 50% 0 0)" }}
            />
          </div>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <StarIcon
            key={`empty-${i}`}
            className={`${starSizeClass} text-muted-foreground/30`}
          />
        ))}
      </div>
      {totalReviews !== undefined && (
        <span className={`${textSizeClass} text-muted-foreground`}>
          {rating > 0 ? rating.toFixed(1) : "Tidak ada review"}
          {totalReviews > 0 ? ` (${totalReviews} reviews)` : ""}
        </span>
      )}
    </div>
  );
}
