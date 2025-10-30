import type { NextApiRequest, NextApiResponse } from 'next';
import { Server as IOServer, Socket } from 'socket.io';
import { roomStore } from '@/server/roomStore';

type NextApiResponseServerIO = NextApiResponse & {
  socket: any & { server: any & { io?: IOServer } };
};

export const config = { api: { bodyParser: false } };

export default function handler(req: NextApiRequest, res: NextApiResponseServerIO) {
  if (!res.socket.server.io) {
    const io = new IOServer(res.socket.server, {
      path: '/api/socket',
      addTrailingSlash: false,
    });

    io.on('connection', (socket: Socket) => {
      socket.on('join', ({ roomId, name }: { roomId: string; name: string }) => {
        const room = roomStore.getRoom(roomId) || roomStore.createRoom();
        const player = roomStore.addPlayer(room.id, String(name || 'Player'), socket.id);
        socket.join(room.id);
        socket.data = { roomId: room.id, playerId: player.id, name: player.name };
        io.to(room.id).emit('room_update', scrubRoom(room.id));
      });

      socket.on('leave', () => {
        const { roomId } = socket.data || {};
        if (roomId) {
          roomStore.removePlayer(roomId, socket.id);
          socket.leave(roomId);
          io.to(roomId).emit('room_update', scrubRoom(roomId));
        }
      });

      socket.on('start_round', () => {
        const { roomId } = socket.data || {};
        if (!roomId) return;
        roomStore.startRound(roomId);
        io.to(roomId).emit('room_update', scrubRoom(roomId));
      });

      socket.on('ask_card', ({ roomId, askerId, cardId }: { roomId: string; askerId: string; cardId: string }) => {
        try {
          const { toPlayerId } = roomStore.askCard(roomId, askerId, cardId);
          // Send only to category-holder
          const target = findSocketByPlayerId(io, roomId, toPlayerId);
          target?.emit('incoming_card', { cardId, askerId });
        } catch (e) {
          socket.emit('error_message', { message: (e as Error).message });
        }
      });

      socket.on('answer_card', ({ roomId, askerId, result }: { roomId: string; askerId: string; result: 'yes' | 'no' }) => {
        try {
          const { bench, turnEnded } = roomStore.answerCard(roomId, askerId, result);
          io.to(roomId).emit('bench_update', { bench, askerId });
          if (turnEnded) io.to(roomId).emit('turn_end', {});
          io.to(roomId).emit('room_update', scrubRoom(roomId));
        } catch (e) {
          socket.emit('error_message', { message: (e as Error).message });
        }
      });

      socket.on('guess_category', ({ roomId, askerId, guessText }: { roomId: string; askerId: string; guessText: string }) => {
        if (typeof guessText !== 'string' || guessText.length < 1 || guessText.length > 100) return;
        try {
          const { toPlayerId } = roomStore.guessCategory(roomId, askerId, guessText);
          const target = findSocketByPlayerId(io, roomId, toPlayerId);
          target?.emit('incoming_guess', { askerId, guessText });
        } catch (e) {
          socket.emit('error_message', { message: (e as Error).message });
        }
      });

      socket.on('guess_result', ({ roomId, correct }: { roomId: string; correct: boolean }) => {
        roomStore.guessResult(roomId, !!correct);
        io.to(roomId).emit('guess_result', { correct });
        io.to(roomId).emit('room_update', scrubRoom(roomId));
      });

      socket.on('disconnect', () => {
        const { roomId } = socket.data || {};
        if (roomId) {
          roomStore.removePlayer(roomId, socket.id);
          io.to(roomId).emit('room_update', scrubRoom(roomId));
        }
      });
    });

    res.socket.server.io = io;
  }
  res.end();
}

function scrubRoom(roomId: string) {
  const room = roomStore.getRoom(roomId);
  if (!room) return null;
  return {
    id: room.id,
    hostId: room.hostId,
    players: room.players.map(p => ({ id: p.id, name: p.name })),
    turnIndex: room.turnIndex,
    round: { ...room.round, categoryTextHidden: undefined },
  };
}

function findSocketByPlayerId(io: IOServer, roomId: string, playerId: string) {
  const room = roomStore.getRoom(roomId);
  if (!room) return undefined;
  const player = room.players.find(p => p.id === playerId);
  if (!player) return undefined;
  for (const s of io.sockets.sockets.values()) {
    if (s.id === player.socketId) return s;
  }
  return undefined;
}


