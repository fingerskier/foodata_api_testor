const SEARCH_URL = 'https://api.nal.usda.gov/fdc/v1/foods/search';

export async function search(query, apiKey = '') {
  const url = new URL(SEARCH_URL);
  url.searchParams.set('api_key', apiKey.trim() || 'DEMO_KEY');
  const response = await fetch(url.toString(), {
    method: 'POST',
    redirect: 'error',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: query.trim(), pageSize: 5 }),
  });
  if (!response.ok) {
    const hint = response.status === 429 ? ' The API quota is exhausted; try again later.' : '';
    throw new Error(`USDA returned HTTP ${response.status}.${hint}`);
  }
  const data = await response.json();
  if (!Array.isArray(data?.foods)) throw new Error('Unexpected USDA search response.');
  return data;
}
