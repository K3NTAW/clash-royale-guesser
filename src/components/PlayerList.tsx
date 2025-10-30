type PlayerRow = { id: string; name: string };

type Props = {
  players: PlayerRow[];
  hostId: string;
  currentAskerId?: string;
  categoryHolderId?: string;
};

export function PlayerList({ players, hostId, currentAskerId, categoryHolderId }: Props) {
  return (
    <div className="card p-3">
      <h2 className="mb-2 font-semibold">Players</h2>
      <ul className="space-y-2">
        {players.map(p => (
          <li key={p.id} className="flex items-center justify-between">
            <span>{p.name}</span>
            <span className="text-xs text-neutral-400">
              {p.id === hostId ? 'Host' : ''}
              {p.id === currentAskerId ? ' • Asking' : ''}
              {p.id === categoryHolderId ? ' • Category-holder' : ''}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}


