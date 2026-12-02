import { useState } from 'react';
import { search } from '../lib/api';
import Food from './Food';

const STORAGE_KEY = 'foodata_api_testor.usdaApiKey';

function readKey() {
  try { return localStorage.getItem(STORAGE_KEY) || ''; }
  catch { return ''; }
}

export default function Search() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState(readKey);
  const [remember, setRemember] = useState(Boolean(apiKey));
  const [storageError, setStorageError] = useState('');

  function updateKey(value, persist) {
    setApiKey(value);
    setStorageError('');
    try {
      if (persist && value.trim()) localStorage.setItem(STORAGE_KEY, value.trim());
      else if (remember) localStorage.removeItem(STORAGE_KEY);
      setRemember(persist);
    } catch {
      setStorageError('Could not update the saved key. Check your browser’s site storage settings.');
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (!query.trim() || loading) return;
    setLoading(true);
    setResult(null);
    setError('');
    try {
      setResult(await search(query, apiKey));
    } catch (err) {
      setError(err instanceof TypeError ? 'Cannot reach USDA. Check your internet connection and retry.' : err.message);
    } finally {
      setLoading(false);
    }
  }

  return <main>
    <h1>FoodData Central search</h1>
    <p>Each search shows up to five foods and requires an internet connection.</p>
    <fieldset>
      <legend>API access</legend>
      <label>USDA API key <input type="password" autoComplete="off" value={apiKey}
        placeholder="Leave blank for DEMO_KEY" onChange={e => updateKey(e.target.value, remember)} /></label>
      <label><input type="checkbox" checked={remember} aria-describedby="remember-info"
        onChange={e => updateKey(apiKey, e.target.checked)} /> Remember on this device</label>
      <p id="remember-info"><small>Info: Other apps on fingerskier.github.io can read a remembered key.</small></p>
      <button type="button" disabled={!apiKey && !remember} onClick={() => updateKey('', false)}>Forget key</button>
      {storageError && <p role="alert">{storageError}</p>}
    </fieldset>
    <form onSubmit={submit}>
      <label>Search query <input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <button disabled={!query.trim() || loading}>Search</button>
    </form>
    <p role="status">{loading ? 'Searching USDA…' : result && (result.foods.length
      ? `Showing ${result.foods.length} of ${result.totalHits} matches.` : 'No foods found.')}</p>
    {error && <p role="alert">{error}</p>}
    {result && <>
      <details><summary>Search metadata</summary><pre>{JSON.stringify({ totalHits: result.totalHits,
        currentPage: result.currentPage, totalPages: result.totalPages, criteria: result.foodSearchCriteria }, null, 2)}</pre></details>
      {result.foods.map(food => <Food key={food.fdcId} data={food} />)}
    </>}
  </main>;
}
