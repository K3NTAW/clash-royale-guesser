import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { getSocket } from '@/lib/socket';
import { CardSelector } from '@/components/CardSelector';
import { Bench } from '@/components/Bench';
import { PlayerList } from '@/components/PlayerList';
import { GuessModal } from '@/components/GuessModal';
import { IncomingCardModal } from '@/components/IncomingCardModal';
import { GuessReviewModal } from '@/components/GuessReviewModal';
import type { BenchEntry, Card } from '@/types';

type RoomView = {
  id: string;
  hostId: string;
  players: { id: string; name: string }[];
  turnIndex: number;
  round: {
    currentAskerId: string;
    categoryHolderId: string;
    bench: BenchEntry[];
    status: 'idle' | 'active' | 'ended';
  };
};

export default function RoomPage() {
  const router = useRouter();
  const { roomId } = router.query as { roomId?: string };
  const name = (router.query.name as string) || 'Player';
  const socketRef = useRef(getSocket());

  const [cards, setCards] = useState<Card[]>([]);
  const [cardsById, setCardsById] = useState<Record<string, Card>>({});
  const [room, setRoom] = useState<RoomView | null>(null);
  const [bench, setBench] = useState<BenchEntry[]>([]);
  const [incomingCardId, setIncomingCardId] = useState<string | null>(null);
  const [guessOpen, setGuessOpen] = useState(false);
  const [reviewGuess, setReviewGuess] = useState<string | null>(null);
  const myId = useRef<string | null>(null);

  useEffect(() => { fetch('/api/cards').then(r => r.json()).then((list: Card[]) => { setCards(list); setCardsById(Object.fromEntries(list.map(c => [c.id, c]))); }); }, []);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !roomId) return;
    // Ensure server is initialized
    fetch('/api/socket');
    socket.emit('join', { roomId, name });

    socket.on('room_update', (r: RoomView) => {
      setRoom(r);
      setBench(r?.round?.bench || []);
    });
    socket.on('bench_update', ({ bench: b }: { bench: BenchEntry[] }) => setBench(b));
    socket.on('incoming_card', ({ cardId }: { cardId: string }) => setIncomingCardId(cardId));
    socket.on('incoming_guess', ({ guessText }: { guessText: string }) => setReviewGuess(guessText));
    return () => {
      socket.off('room_update');
      socket.off('bench_update');
      socket.off('incoming_card');
      socket.emit('leave');
    };
  }, [roomId, name]);

  const isMyTurn = useMemo(() => {
    if (!room) return false;
    // We don't have myId explicitly; in this prototype, allow asking actions from anyone for demo
    return true;
  }, [room]);

  function askCard(cardId: string) {
    if (!room) return;
    const askerId = room.players[room.turnIndex]?.id;
    socketRef.current.emit('ask_card', { roomId: room.id, askerId, cardId });
  }

  function answerIncoming(result: 'yes' | 'no') {
    if (!room) return;
    const askerId = room.players[room.turnIndex]?.id;
    socketRef.current.emit('answer_card', { roomId: room.id, askerId, result });
    setIncomingCardId(null);
  }

  function submitGuess(text: string) {
    if (!room) return;
    const askerId = room.players[room.turnIndex]?.id;
    setGuessOpen(false);
    socketRef.current.emit('guess_category', { roomId: room.id, askerId, guessText: text });
  }

  function submitGuessReview(correct: boolean) {
    if (!room) return;
    socketRef.current.emit('guess_result', { roomId: room.id, correct });
    setReviewGuess(null);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Room {roomId}</h1>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => setGuessOpen(true)} disabled={!isMyTurn}>Guess Category</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="md:col-span-1">
          <PlayerList players={room?.players || []} hostId={room?.hostId || ''} currentAskerId={room?.round?.currentAskerId} categoryHolderId={room?.round?.categoryHolderId} />
        </div>
        <div className="md:col-span-3 flex flex-col gap-3">
          <Bench bench={bench} cardsById={cardsById} />
          <CardSelector onSelect={askCard} />
        </div>
      </div>

      <GuessModal open={guessOpen} onClose={() => setGuessOpen(false)} onSubmit={submitGuess} />
      <IncomingCardModal open={!!incomingCardId} cardName={incomingCardId ? cardsById[incomingCardId]?.name : undefined} onAnswer={answerIncoming} />
      <GuessReviewModal open={reviewGuess !== null} guessText={reviewGuess ?? undefined} onResult={submitGuessReview} />
    </main>
  );
}


