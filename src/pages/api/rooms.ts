import type { NextApiRequest, NextApiResponse } from 'next';
import { roomStore } from '@/server/roomStore';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const room = roomStore.createRoom();
    return res.status(200).json({ id: room.id });
  }
  if (req.method === 'GET') {
    const id = String(req.query.id || '');
    const room = id ? roomStore.getRoom(id) : null;
    if (!room) return res.status(404).json({ error: 'Room not found' });
    return res.status(200).json({
      id: room.id,
      hostId: room.hostId,
      players: room.players.map(p => ({ id: p.id, name: p.name })),
      turnIndex: room.turnIndex,
      round: { ...room.round, categoryTextHidden: undefined },
    });
  }
  return res.status(405).end();
}


