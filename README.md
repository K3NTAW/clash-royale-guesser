# Clash Royale Guesser (Prototype)

Multiplayer turn-based guessing game using the Clash Royale card library. Built with Next.js + Socket.IO. Rooms are ephemeral and stored in-memory. Card list is cached server-side and falls back to a local seed when no API key is provided.

## Features
- Create/join multiple rooms; isolated real-time state
- Private category assignment in a rotated turn order
- Ask cards, receive private Yes/No from category-holder; bench updates with green/red
- Guess category anytime; category-holder marks Correct/Incorrect
- Card selector with names and images; search/filter
- Mobile-responsive UI (Tailwind)

## Tech Stack
- Next.js (React)
- Socket.IO (Next API route)
- TypeScript
- Tailwind CSS

## Environment
Create `.env.local` with:

```
# Clash Royale API token (server-side only). If empty, server uses sample cards.
CLASH_ROYALE_API_KEY=

# Optional: override websocket URL for clients if using a proxy
# NEXT_PUBLIC_WS_URL=
```

If you cannot create `.env.example` in your environment, copy from the snippet above.

## Getting Started

1. Install dependencies:

```bash
pnpm install
# or
npm install
```

2. Run dev server:

```bash
npm run dev
```

3. Open two browser windows and navigate to `http://localhost:3000`.

4. In one window, enter a name and click Create Room. Copy the URL code.

5. In the second window, enter a name and the same room code to join.

### Demo Script
- Player A creates room, assigns a private category to Player B when prompted.
- Player B asks about a card using the Card Selector; Player A privately answers Yes/No.
- Player B’s bench shows the card as green/red. On No, the turn passes.
- Player B can Guess Category; Player A marks Correct to reveal and end the round.

## API & Realtime
- `GET /api/cards` — returns cached list of cards. Uses `CLASH_ROYALE_API_KEY` when available; otherwise uses bundled sample cards.
- `POST /api/rooms` — creates a room `{ id }`.
- `GET /api/rooms?id=ROOM_ID` — returns room info.
- WebSocket namespace (room-scoped): events described in `src/server/socketEvents.ts` and `src/server/roomStore.ts`.

Events:
- `join`, `leave`, `start_round`, `ask_card`, `answer_card`, `bench_update`, `guess_category`, `guess_result`, `turn_end`, `room_update`, `incoming_card`, `incoming_guess`.

## Notes on Clash Royale API
- Official endpoint: `https://api.clashroyale.com/v1/cards`
- Requires header: `Authorization: Bearer <CLASH_ROYALE_API_KEY>`
- To avoid rate limits, we cache the response in-memory for the server lifetime.

## Tests
Run unit tests for core room transitions:

```bash
npm run test
```

## Project Structure
```
src/
  components/           # UI components
  lib/                  # client utilities (socket)
  pages/                # Next pages (lobby, room)
    api/                # API routes (cards, rooms, socket)
  server/               # in-memory room store and socket wiring
  types/                # shared types
  styles/               # Tailwind styles
```

## Security & Privacy
- No persistent auth; users provide a display name to join.
- API key is server-side only. The client never receives it.
- Inputs are validated on server (length, shape) and client (basic checks).

## License
Prototype for demonstration purposes.


# clash-royale-guesser
