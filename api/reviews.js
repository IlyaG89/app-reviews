// Vercel Serverless Function for transparent production proxying
export default async function handler(req, res) {
  // We use a separate env var on Vercel so the frontend VITE_API_URL can be set to '/api/reviews'
  const secretUrl = process.env.SECRET_APPFIGURES_URL;

  if (!secretUrl) {
    return res.status(500).json({ error: 'SECRET_APPFIGURES_URL is not configured on the server.' });
  }

  const targetUrl = new URL(secretUrl);
  
  // Forward all query parameters (like stars, q, sort, etc)
  for (const [key, value] of Object.entries(req.query)) {
    targetUrl.searchParams.append(key, value);
  }

  try {
    const apiRes = await fetch(targetUrl.toString(), {
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!apiRes.ok) {
      throw new Error(`Upstream API responded with status: ${apiRes.status}`);
    }

    const data = await apiRes.json();
    
    // Add aggressive caching headers to Vercel CDN if needed, 
    // but default standard JSON response is fine:
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
    return res.status(200).json(data);
    
  } catch (err) {
    console.error('Serverless proxy error:', err);
    return res.status(500).json({ error: 'Failed to fetch reviews through proxy' });
  }
}
