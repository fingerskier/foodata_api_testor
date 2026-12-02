import { search } from './api';

afterEach(() => { delete global.fetch; });

test('posts trimmed search criteria with the public demo key, never a build credential', async () => {
  const result = { totalHits: 0, foods: [] };
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => result });
  expect(await search('  Cheddar cheese  ')).toEqual(result);
  const [url, options] = global.fetch.mock.calls[0];
  // Compare as a boolean so even a regression cannot print a credential in test output.
  expect(String(url) === 'https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY').toBe(true);
  expect(options.method).toBe('POST');
  expect(options.headers['Content-Type']).toBe('application/json');
  expect(JSON.parse(options.body)).toEqual({ query: 'Cheddar cheese', pageSize: 5 });
});
test.each([403, 429, 503])('reports HTTP %i even without a JSON error body', async status => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status });
  await expect(search('beans')).rejects.toThrow(new RegExp(String(status)));
});

test('rejects malformed success data rather than displaying no matches', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
  await expect(search('beans')).rejects.toThrow(/unexpected/i);
});
