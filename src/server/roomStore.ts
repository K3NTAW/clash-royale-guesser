import { randomUUID } from 'crypto';
import type { BenchEntry, Player, Room } from '@/types';

export class RoomStore {
  private rooms = new Map<string, Room>();

  createRoom(): Room {
    const id = this.generateCode();
    const room: Room = {
      id,
      hostId: '',
      players: [],
      turnIndex: 0,
      round: {
        currentAskerId: '',
        categoryHolderId: '',
        bench: [],
        status: 'idle',
      },
    };
    this.rooms.set(id, room);
    return room;
  }

  getRoom(id: string) {
    return this.rooms.get(id);
  }

  addPlayer(roomId: string, name: string, socketId: string): Player {
    const room = this.requireRoom(roomId);
    const player: Player = { id: randomUUID(), name, socketId };
    room.players.push(player);
    if (!room.hostId) room.hostId = player.id;
    if (room.round.status === 'idle' && room.players.length >= 2) {
      this.startRound(roomId);
    }
    return player;
  }

  removePlayer(roomId: string, socketId: string): Player | undefined {
    const room = this.getRoom(roomId);
    if (!room) return undefined;
    const idx = room.players.findIndex(p => p.socketId === socketId);
    if (idx === -1) return undefined;
    const [removed] = room.players.splice(idx, 1);
    if (room.players.length === 0) {
      this.rooms.delete(roomId);
      return removed;
    }
    if (removed.id === room.hostId) room.hostId = room.players[0].id;
    // If category-holder left, host can claim category (handled at socket layer)
    if (removed.id === room.round.categoryHolderId) {
      room.round.categoryHolderId = room.hostId;
    }
    if (removed.id === room.round.currentAskerId) {
      this.advanceTurn(roomId);
    }
    return removed;
  }

  startRound(roomId: string, categoryAssignments?: Map<string, string>) {
    const room = this.requireRoom(roomId);
    if (room.players.length < 2) return;
    room.turnIndex = room.turnIndex % room.players.length;
    const currentAsker = room.players[room.turnIndex];
    const categoryHolder = room.players[(room.turnIndex + 1) % room.players.length];
    room.round = {
      currentAskerId: currentAsker.id,
      categoryHolderId: categoryHolder.id,
      bench: [],
      status: 'active',
      categoryTextHidden: categoryAssignments?.get(categoryHolder.id),
    };
  }

  askCard(roomId: string, askerId: string, cardId: string): { toPlayerId: string; cardId: string } {
    const room = this.requireRoom(roomId);
    if (room.round.status !== 'active' || room.round.currentAskerId !== askerId) {
      throw new Error('Not your turn');
    }
    return { toPlayerId: room.round.categoryHolderId, cardId };
  }

  answerCard(roomId: string, askerId: string, result: 'yes' | 'no'): { bench: BenchEntry[]; turnEnded: boolean } {
    const room = this.requireRoom(roomId);
    if (room.round.status !== 'active' || room.round.currentAskerId !== askerId) {
      throw new Error('Invalid answer context');
    }
    room.round.bench.push({ cardId: room.round.bench.length.toString(), result });
    const turnEnded = result === 'no';
    if (turnEnded) this.advanceTurn(roomId);
    return { bench: room.round.bench, turnEnded };
  }

  guessCategory(roomId: string, askerId: string, guessText: string): { toPlayerId: string; guessText: string } {
    const room = this.requireRoom(roomId);
    if (room.round.status !== 'active' || room.round.currentAskerId !== askerId) {
      throw new Error('Not your turn');
    }
    return { toPlayerId: room.round.categoryHolderId, guessText };
  }

  guessResult(roomId: string, correct: boolean) {
    const room = this.requireRoom(roomId);
    if (correct) {
      room.round.status = 'ended';
    } else {
      this.advanceTurn(roomId);
    }
  }

  advanceTurn(roomId: string) {
    const room = this.requireRoom(roomId);
    room.turnIndex = (room.turnIndex + 1) % room.players.length;
    const currentAsker = room.players[room.turnIndex];
    const categoryHolder = room.players[(room.turnIndex + 1) % room.players.length];
    room.round = {
      currentAskerId: currentAsker.id,
      categoryHolderId: categoryHolder.id,
      bench: [],
      status: 'active',
    };
  }

  private requireRoom(id: string): Room {
    const room = this.rooms.get(id);
    if (!room) throw new Error('Room not found');
    return room;
  }

  private generateCode() {
    return Math.random().toString(36).slice(2, 8).toUpperCase();
  }
}

export const roomStore = new RoomStore();


