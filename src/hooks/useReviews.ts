import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchReviews } from '../api/reviews';
import type { ReviewsResponse } from '../api/reviews';
import type { FiltersState } from './useFilters';

export function useReviews(filters: FiltersState) {
  return useInfiniteQuery<ReviewsResponse, Error>({
    queryKey: ['reviews', filters.q, filters.stars],
    queryFn: ({ pageParam = 1 }) => fetchReviews(pageParam as number, filters.q, filters.stars),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      // If there are more pages, return the next page number
      if (lastPage.this_page < lastPage.pages) {
        return lastPage.this_page + 1;
      }
      // Return undefined to indicate we've reached the end
      return undefined;
    },
  });
}
