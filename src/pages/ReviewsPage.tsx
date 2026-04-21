import { Filters } from '../components/Filters';
import { ReviewCard } from '../components/ReviewCard';
import { useFilters } from '../hooks/useFilters';
import { useReviews } from '../hooks/useReviews';
import { groupReviewsByChronology } from '../utils/grouping';
import { useMemo } from 'react';

export default function ReviewsPage() {
  const { q, stars, setFilters } = useFilters();
  const { 
    data, 
    isLoading, 
    isError, 
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useReviews({ q, stars });

  // Flatten the React Query infinity format into a raw array
  const flatReviews = useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flatMap(page => page.reviews);
  }, [data]);

  // Group by semantic date
  const groupedSections = useMemo(() => {
    return groupReviewsByChronology(flatReviews);
  }, [flatReviews]);

  const totalReviewsCount = data?.pages?.[0]?.total || 0;

  return (
    <div className="min-h-screen bg-gray-50 pt-10 pb-20 px-6 font-sans text-gray-900">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
          ChatGPT Reviews
        </h1>
        <p className="text-gray-500 font-medium mt-2">
          Discover latest insights across standard time horizons.
        </p>

        <Filters 
          initialQ={q} 
          initialStars={stars} 
          onChange={setFilters} 
        />

        {/* Totals Label */}
        {!isLoading && !isError && totalReviewsCount > 0 && (
          <div className="mb-6 pl-2 text-sm font-semibold text-gray-500 uppercase tracking-wider">
            {totalReviewsCount.toLocaleString()} {totalReviewsCount === 1 ? 'review' : 'reviews'} found
          </div>
        )}

        {/* Global Loading */}
        {isLoading && (
          <div className="flex justify-center py-20">
            <div className="animate-pulse flex flex-col items-center gap-3">
               <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-blue-500 animate-spin"></div>
               <span className="text-sm font-medium text-gray-500">Fetching reviews...</span>
            </div>
          </div>
        )}
        
        {/* Error Boundary */}
        {isError && (
          <div className="bg-red-50 text-red-800 px-6 py-4 rounded-2xl border border-red-200 font-medium max-w-sm">
            Something went wrong: {error.message}
          </div>
        )}

        {/* Empty States */}
        {!isLoading && !isError && flatReviews.length === 0 && (
          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-12 text-center mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No reviews found</h3>
            <p className="text-gray-500">We couldn't find any reviews matching "{q}" or the selected ratings.</p>
          </div>
        )}

        {/* Rendering Content */}
        {!isLoading && groupedSections.map((section) => (
          <section key={section.title} className="mb-14">
            <h2 className="text-lg font-bold text-gray-900 mb-5 pl-2 relative before:absolute before:left-0 before:-top-0.5 before:bottom-0.5 before:w-1 before:bg-blue-500 before:rounded-full">
              {section.title}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {section.reviews.map(review => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          </section>
        ))}

        {/* Action Controls */}
        {hasNextPage && (
          <div className="mt-12 flex justify-center">
            <button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="px-8 py-3.5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-semibold shadow-md transition-all disabled:opacity-70 disabled:cursor-not-allowed group flex items-center gap-2"
            >
              {isFetchingNextPage ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Loading...
                </>
              ) : 'Load more reviews'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
