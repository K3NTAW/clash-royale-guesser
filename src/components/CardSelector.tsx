import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import type { Card } from '@/types';

type Props = {
  onSelect: (cardId: string) => void;
};

export function CardSelector({ onSelect }: Props) {
  const [cards, setCards] = useState<Card[]>([]);
  const [q, setQ] = useState('');

  useEffect(() => {
    fetch('/api/cards').then(r => r.json()).then(setCards).catch(() => setCards([]));
  }, []);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return cards;
    return cards.filter(c => c.name.toLowerCase().includes(t));
  }, [cards, q]);

  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center gap-2">
        <input className="input" placeholder="Search cards" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {filtered.map(c => (
          <button key={c.id} className="card p-2 hover:bg-neutral-800 text-left" onClick={() => onSelect(c.id)}>
            {c.imageUrl ? (
              <div className="relative mx-auto mb-2 h-24 w-24">
                <Image src={c.imageUrl} alt={c.name} fill sizes="96px" className="object-contain" />
              </div>
            ) : null}
            <div className="text-sm">{c.name}</div>
          </button>
        ))}
      </div>
    </div>
  );
}


