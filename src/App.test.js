import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

const ok = foods => ({ ok: true, json: async () => ({ totalHits: foods.length, foods }) });
const sample = { fdcId: 2057648, description: 'CHEDDAR CHEESE', foodNutrients: [
  { nutrientId: 1003, nutrientName: 'Protein', value: 24, unitName: 'G' },
] };

beforeEach(() => { localStorage.clear(); global.fetch = jest.fn(); });
afterEach(() => { delete global.fetch; });

test('uses a personal key without saving until opt-in, restores it, and forgets it', async () => {
  global.fetch.mockResolvedValue(ok([]));
  let view = render(<App />);
  const field = () => screen.getByLabelText('USDA API key');
  const remember = () => screen.getByRole('checkbox', { name: 'Remember on this device' });
  expect(remember()).not.toBeChecked();
  expect(remember()).toHaveAccessibleDescription(/other apps on fingerskier\.github\.io/i);
  const example = 'test-only+A&B';
  fireEvent.change(field(), { target: { value: example } });
  fireEvent.change(screen.getByLabelText(/search query/i), { target: { value: 'rice' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  await screen.findByText(/no foods found/i);
  expect(new URL(global.fetch.mock.calls[0][0]).searchParams.get('api_key')).toBe(example);
  view.unmount();
  view = render(<App />);
  expect(field()).toHaveValue('');
  fireEvent.change(field(), { target: { value: example } });
  fireEvent.click(remember());
  view.unmount();
  view = render(<App />);
  expect(field()).toHaveValue(example);
  expect(remember()).toBeChecked();
  fireEvent.click(remember());
  expect(field()).toHaveValue(example);
  view.unmount();
  view = render(<App />);
  expect(field()).toHaveValue('');
  fireEvent.change(field(), { target: { value: example } });
  fireEvent.click(remember());
  fireEvent.click(screen.getByRole('button', { name: 'Forget key' }));
  expect(field()).toHaveValue('');
  view.unmount();
  render(<App />);
  expect(remember()).not.toBeChecked();
  expect(field()).toHaveValue('');
});

test('searches on submit and shows USDA search nutrients and match count', async () => {
  global.fetch.mockResolvedValue(ok([sample]));
  render(<App />);
  const button = screen.getByRole('button', { name: 'Search' });
  expect(button).toBeDisabled();
  fireEvent.change(screen.getByLabelText(/search query/i), { target: { value: 'cheese' } });
  fireEvent.click(button);
  expect(button).toBeDisabled();
  expect(await screen.findByText('CHEDDAR CHEESE')).toBeInTheDocument();
  expect(screen.getByText('Protein')).toBeInTheDocument();
  expect(screen.getByText('24 G')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Showing 1 of 1');
});

test('can retry after a rate limit and distinguish empty results', async () => {
  global.fetch.mockResolvedValueOnce({ ok: false, status: 429 }).mockResolvedValueOnce(ok([]));
  render(<App />);
  fireEvent.change(screen.getByLabelText(/search query/i), { target: { value: 'cheese' } });
  const button = screen.getByRole('button', { name: 'Search' });
  fireEvent.click(button);
  expect(await screen.findByRole('alert')).toHaveTextContent(/429.*quota/i);
  fireEvent.click(button);
  expect(await screen.findByText(/no foods found/i)).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
test('logs a serving in grams against the USDA food identifier', async () => {
  global.fetch.mockResolvedValue(ok([sample]));
  render(<App />);
  fireEvent.change(screen.getByLabelText(/search query/i), { target: { value: 'cheese' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Eat' }));
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantity' }), { target: { value: '25' } });
  fireEvent.click(screen.getByRole('button', { name: 'Ate' }));
  expect(JSON.parse(localStorage.getItem('feedings'))).toEqual([{ id: sample.fdcId, grams: 25 }]);
});
test('identifies a network outage without suggesting there were no matches', async () => {
  global.fetch.mockRejectedValue(new TypeError('Failed to fetch'));
  render(<App />);
  fireEvent.change(screen.getByLabelText(/search query/i), { target: { value: 'rice' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/internet connection/i);
  expect(screen.queryByText(/no foods found/i)).not.toBeInTheDocument();
});
