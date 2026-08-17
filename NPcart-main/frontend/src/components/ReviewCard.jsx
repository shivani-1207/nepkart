import { Star } from "lucide-react";

export default function ReviewCard({ review }) {
  return (
    <article className="panel p-4">
      <div className="flex items-center justify-between">
        <strong>{review.customer?.name || "Customer"}</strong>
        <span className="flex items-center gap-1 text-amber-600">
          <Star size={15} fill="currentColor" /> {review.rating}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-600">{review.reviewText || "No written review."}</p>
    </article>
  );
}
