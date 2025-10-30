import { useState } from 'react';
import { useRouter } from 'next/router';

export default function Lobby() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [creating, setCreating] = useState(false);

  async function createRoom() {
    if (!name.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/rooms', { method: 'POST' });
      const data = await res.json();
      const id = data.id as string;
      router.push(`/room/${id}?name=${encodeURIComponent(name)}`);
    } finally {
      setCreating(false);
    }
  }

  function joinRoom() {
    if (!name.trim() || !roomCode.trim()) return;
    router.push(`/room/${roomCode}?name=${encodeURIComponent(name)}`);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">Clash Royale Guesser</h1>
      <div className="card p-4">
        <label className="mb-2 block text-sm">Display name</label>
        <input className="input" placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} />
      </div>

      <div className="card p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <button className="btn-primary" onClick={createRoom} disabled={creating || !name.trim()}>
            Create Room
          </button>
          <span className="text-neutral-400 text-sm">or</span>
          <input className="input" placeholder="Room code" value={roomCode} onChange={e => setRoomCode(e.target.value)} />
          <button className="btn-secondary" onClick={joinRoom} disabled={!name.trim() || !roomCode.trim()}>
            Join
          </button>
        </div>
        <p className="text-sm text-neutral-400">
          Create a new room or join an existing one with a code. Your name is used for this session only.
        </p>
      </div>
    </main>
  );
}


