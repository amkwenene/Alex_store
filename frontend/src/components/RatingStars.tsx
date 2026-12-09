import { Star } from "lucide-react";
import clsx from "clsx";

export function RatingStars({
  rating,
  count,
  size = 14,
  showCount = true,
}: {
  rating: number;
  count?: number;
  size?: number;
  showCount?: boolean;
}) {
  const rounded = Math.round(rating ?? 0);
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={clsx(
              star <= rounded ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200",
            )}
          />
        ))}
      </div>
      {showCount && (
        <span className="text-xs text-muted">
          {rating > 0 ? Number(rating).toFixed(1) : "New"}
          {typeof count === "number" && count > 0 ? ` (${count})` : ""}
        </span>
      )}
    </div>
  );
}
