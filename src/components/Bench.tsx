import type { BenchEntry, Card } from '@/types';

type Props = {
  bench: BenchEntry[];
  cardsById: Record<string, Card>;
};

export function Bench({ bench, cardsById }: Props) {
  return (
    <div className="card p-2 overflow-x-auto">
      <div className="flex gap-2">
        {bench.map((b, i) => {
          const c = cardsById[b.cardId];
          return (
            <div key={i} className={`px-2 py-1 rounded text-xs ${b.result === 'yes' ? 'bg-green-700' : 'bg-red-700'}`}>
              {c?.name || b.cardId}
            </div>
          );
        })}
      </div>
    </div>
  );
}


