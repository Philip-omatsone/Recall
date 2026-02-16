"use client";

import { Star } from "lucide-react";

export function StarRating({
  rating,
  onChange,
  readonly = false,
  size = 18,
}: {
  rating: number | null;
  onChange?: (rating: number | null) => void;
  readonly?: boolean;
  size?: number;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => {
            if (!onChange) return;
            onChange(rating === star ? null : star);
          }}
          className={`transition-colors ${readonly ? "cursor-default" : "cursor-pointer hover:scale-110"}`}
        >
          <Star
            size={size}
            className={
              rating && star <= rating
                ? "fill-warm-gold text-warm-gold"
                : "text-warm-border"
            }
          />
        </button>
      ))}
    </div>
  );
}
