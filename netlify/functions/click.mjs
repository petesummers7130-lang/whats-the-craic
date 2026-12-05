// What's the Craic: counts presses on ticket and listing links, so you can show venues how many people you send them.
// Stores one tiny record per click in Netlify Blobs. Nothing about the person is stored: only the website, the event title and the month.
import { getStore } from '@netlify/blobs';

const slug = (s, n) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, n);

export default async (req) => {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  const body = (await req.text()).slice(0, 2000);
  let b; try { b = JSON.parse(body); } catch { return new Response(null, { status: 400 }); }
  const host = String(b.h || '').toLowerCase().replace(/^www\./, '').slice(0, 80);
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) return new Response(null, { status: 400 });
  const kind = b.k === 'tix' ? 'tix' : 'info';
  const ev = slug(b.t, 80) || '-';
  const month = new Date().toISOString().slice(0, 7);
  const key = `clicks/${month}/${host}/${kind}/${ev}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await getStore('craic').set(key, '1');
  return new Response(null, { status: 204 });
};

export const config = { path: '/api/click' };
