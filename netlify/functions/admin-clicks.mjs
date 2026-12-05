// What's the Craic: private click report for /admin.html. Uses the same ADMIN_KEY password as the submissions page.
import { getStore } from '@netlify/blobs';

const env = (k) => (globalThis.Netlify?.env?.get(k)) || process.env[k];

export default async (req) => {
  const adminKey = env('ADMIN_KEY');
  if (!adminKey) return Response.json({ error: 'ADMIN_KEY not set' }, { status: 500 });
  if (req.headers.get('x-admin-key') !== adminKey) return Response.json({ error: 'Wrong password' }, { status: 401 });
  const q = new URL(req.url).searchParams.get('month') || '';
  const month = /^\d{4}-\d{2}$/.test(q) ? q : new Date().toISOString().slice(0, 7);

  const { blobs } = await getStore('craic').list({ prefix: `clicks/${month}/` });
  const sites = {};
  for (const { key } of blobs) {
    const [, , host, kind, ev] = key.split('/');
    const s = sites[host] || (sites[host] = { site: host, tix: 0, info: 0, events: {} });
    s[kind === 'tix' ? 'tix' : 'info']++;
    if (ev && ev !== '-') s.events[ev] = (s.events[ev] || 0) + 1;
  }
  const list = Object.values(sites).map((s) => ({ ...s, total: s.tix + s.info,
    events: Object.entries(s.events).sort((a, b) => b[1] - a[1]).slice(0, 15) })).sort((a, b) => b.total - a.total);
  return Response.json({ month, total: blobs.length, sites: list }, { headers: { 'Cache-Control': 'no-store' } });
};

export const config = { path: '/api/admin-clicks' };
