import { describe, it, expect } from 'vitest';
import { RoomStore } from '@/server/roomStore';

describe('RoomStore basic flow', () => {
  it('rotates askers and category-holders on turn end', () => {
    const store = new RoomStore();
    const room = store.createRoom();
    const p1 = store.addPlayer(room.id, 'A', 's1');
    const p2 = store.addPlayer(room.id, 'B', 's2');
    store.startRound(room.id);
    const r1 = store.getRoom(room.id)!;
    expect(r1.round.currentAskerId).toBe(p1.id);
    expect(r1.round.categoryHolderId).toBe(p2.id);
    store.answerCard(room.id, p1.id, 'no');
    const r2 = store.getRoom(room.id)!;
    expect(r2.round.currentAskerId).toBe(p2.id);
  });
});


