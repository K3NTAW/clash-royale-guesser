import type { NextApiRequest, NextApiResponse } from 'next';
import type { Card } from '@/types';

let cachedCards: Card[] | null = null;
let lastFetchTs = 0;
const CACHE_MS = 1000 * 60 * 60; // 1 hour

async function fetchClashRoyaleCards(): Promise<Card[]> {
  const token = process.env.CLASH_ROYALE_API_KEY;
  if (!token) {
    const sample = await import('../../../data/sampleCards.json');
    return sample.default as Card[];
  }
  const res = await fetch('https://api.clashroyale.com/v1/cards', {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 3600 },
  });
  if (!res.ok) {
    const sample = await import('../../../data/sampleCards.json');
    return sample.default as Card[];
  }
  const json = await res.json();
  const items = (json.items || []) as any[];
  const mapped: Card[] = items.map((c) => ({
    id: String(c.id ?? c.key ?? c.name),
    name: c.name,
    imageUrl: c.iconUrls?.medium || c.iconUrls?.evolutionMedium || c.iconUrls?.regular || c.iconUrls?.svg,
    rarity: c.rarity,
    type: c.type,
  }));
  return mapped;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const now = Date.now();
  if (!cachedCards || now - lastFetchTs > CACHE_MS) {
    try {
      cachedCards = await fetchClashRoyaleCards();
      lastFetchTs = now;
    } catch (e) {
      const sample = await import('../../../data/sampleCards.json');
      cachedCards = sample.default as Card[];
      lastFetchTs = now;
    }
  }
  res.status(200).json(cachedCards);
}


