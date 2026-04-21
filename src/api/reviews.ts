export interface Review {
  id: string;
  author: string;
  title: string;
  review: string;
  stars: string; // Note: comes back as string e.g. "4.00"
  date: string; // ISO 8601 string
}

export interface ReviewsResponse {
  total: number;
  pages: number;
  this_page: number;
  reviews: Review[];
}

export async function fetchReviews(
  page: number,
  q: string,
  stars: number[]
): Promise<ReviewsResponse> {
  const baseUrl = import.meta.env.VITE_API_URL;
  if (!baseUrl) {
    throw new Error('VITE_API_URL is missing. Please define it in your .env file.');
  }
  
  // By providing window.location.origin as a base, we can handle both:
  // 1. Local Dev: baseUrl = "https://appfigures..." (Absolute: origin is ignored)
  // 2. Prod Vercel: baseUrl = "/api/reviews" (Relative: becomes https://our-domain/api/reviews)
  const url = new URL(baseUrl, window.location.origin);
  
  // Set default parameters
  url.searchParams.set('page', page.toString());
  url.searchParams.set('count', '25');
  url.searchParams.set('sort', '-date'); // Chronological descending
  
  if (q.trim()) {
    url.searchParams.set('q', q);
  }
  
  if (stars.length > 0) {
    url.searchParams.set('stars', stars.join(','));
  }

  const res = await fetch(url.toString(), {
    headers: {
      'Accept': 'application/json'
    }
  });

  if (!res.ok) {
    throw new Error('Network response was not ok while fetching reviews');
  }

  return res.json();
}
