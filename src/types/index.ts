export type Card = {
  id: string;
  name: string;
  imageUrl: string;
  rarity?: string;
  type?: string;
};

export type BenchEntry = {
  cardId: string;
  result: 'yes' | 'no';
};

export type Player = {
  id: string;
  name: string;
  socketId: string;
};

export type RoundState = {
  currentAskerId: string;
  categoryHolderId: string;
  bench: BenchEntry[];
  status: 'idle' | 'active' | 'ended';
  categoryTextHidden?: string; // stored privately w/ category-holder only context
};

export type Room = {
  id: string;
  hostId: string;
  players: Player[];
  turnIndex: number; // index into players[] for ask order
  round: RoundState;
};


