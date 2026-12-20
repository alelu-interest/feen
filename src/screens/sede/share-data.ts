/** What the page sends to share its card (prove/sede/js/card.js), or since 20/12/2026 the contract as a PDF
 *  (prove/sede/js/contratto.js): read without trusting it. Apart from share.ts, so it can be tested without the phone. */

export type ShareCard = { data: string; name: string; title: string; mime: 'image/png' | 'application/pdf' };

const NAME = /^feen-[a-z0-9-]{1,40}\.(png|pdf)$/;

export function readShare(msg: unknown): ShareCard | null {
  if (!msg || typeof msg !== 'object') return null;
  const m = msg as Record<string, unknown>;
  if (typeof m.data !== 'string' || !m.data || !/^[A-Za-z0-9+/=]+$/.test(m.data)) return null;
  const name = typeof m.name === 'string' && NAME.test(m.name) ? m.name : 'feen.png';
  const title = typeof m.title === 'string' ? m.title.slice(0, 80) : 'FEEN';
  const mime = name.endsWith('.pdf') ? 'application/pdf' : 'image/png';
  return { data: m.data, name, title, mime };
}
