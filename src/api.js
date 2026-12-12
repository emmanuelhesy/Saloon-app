const BASE = import.meta.env.VITE_API_URL || '/api';

async function call(url, opts) {
  const res = await fetch(BASE + url, opts && {
    method: opts.method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(opts.body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data;
}
export const api = {
  services: () => call('/services'),
  slots: (date) => call(`/availability?date=${date}`),
  book: (body) => call('/appointments', { method: 'POST', body }),
  chat: (message) => call('/chat', { method: 'POST', body: { message } }),
};