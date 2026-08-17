import { Star } from "lucide-react";

export default function StarRating({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button" onClick={() => onChange(star)} className="text-amber-500" title={`${star} stars`}>
          <Star size={22} fill={star <= value ? "currentColor" : "none"} />
        </button>
      ))}
    </div>
  );
}
