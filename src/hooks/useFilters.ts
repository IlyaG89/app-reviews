import { useSearchParams } from 'react-router-dom';

export interface FiltersState {
  q: string;
  stars: number[];
}

function parseStarsParam(starsString: string | null): number[] {
  if (!starsString) return [];
  return starsString
    .split(',')
    .map(Number)
    .filter((n) => !isNaN(n) && n >= 1 && n <= 5);
}

export function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read current 'q' (search query) from URL
  const q = searchParams.get('q') || '';
  
  // Read and parse current 'stars' array from URL (e.g. "4,5" -> [4, 5])
  const stars = parseStarsParam(searchParams.get('stars'));

  // Update filters in the URL.
  // We use standard navigation stack (push) so Browser History tracking works naturally.
  const setFilters = (newFilters: Partial<FiltersState>) => {
    setSearchParams((prev) => {
      const updated = new URLSearchParams(prev);
      
      if (newFilters.q !== undefined) {
        if (newFilters.q) updated.set('q', newFilters.q);
        else updated.delete('q');
      }
      
      if (newFilters.stars !== undefined) {
        if (newFilters.stars.length > 0) {
          updated.set('stars', newFilters.stars.join(','));
        } else {
          updated.delete('stars');
        }
      }
      
      return updated;
    });
  };

  return { q, stars, setFilters };
}
