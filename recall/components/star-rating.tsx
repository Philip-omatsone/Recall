"use client";

import { useState } from "react";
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
  const [animatingStar, setAnimatingStar] = useState<number | null>(null);

  function handleClick(star: number) {
    if (!onChange) return;
    setAnimatingStar(star);
    onChange(rating === star ? null : star);
    setTimeout(() => setAnimatingStar(null), 250);
  }

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => handleClick(star)}
          className={`transition-transform ${readonly ? "cursor-default" : "cursor-pointer hover:scale-110"} ${
            animatingStar === star ? "star-pop" : ""
          }`}
        >
          <Star
            size={size}
            className={
              rating && star <= rating
                ? "fill-amber-400 text-amber-400"
                : "text-warm-border"
            }
          />
        </button>
      ))}
    </div>
  );
}
