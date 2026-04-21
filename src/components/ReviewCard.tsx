import type { Review } from '../api/reviews';
import { Star } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export function ReviewCard({ review }: { review: Review }) {
  const rating = parseFloat(review.stars) || 0;
  
  let formattedDate = review.date;
  try {
    formattedDate = format(parseISO(review.date), 'MMM d, yyyy');
  } catch {
    // silently fallback to raw date string if invalid ISO
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-3 group transition-shadow hover:shadow-md">
      {/* Header */}
      <div className="flex justify-between items-start gap-4">
        <div className="flex flex-col gap-1 overflow-hidden">
          <h3 className="font-semibold text-gray-900 truncate">{review.title}</h3>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-100 text-gray-200'}`}
              />
            ))}
          </div>
        </div>
        <span className="text-sm font-medium text-gray-400 whitespace-nowrap pt-0.5">
          {formattedDate}
        </span>
      </div>
      
      {/* Body */}
      <p className="text-gray-600 leading-relaxed text-sm break-words whitespace-pre-wrap">
        {review.review}
      </p>
      
      {/* Footer */}
      <div className="mt-auto pt-4 text-sm text-gray-500 font-medium">
        By <span className="text-gray-800">{review.author}</span>
      </div>
    </div>
  );
}
