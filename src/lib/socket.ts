import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket() {
  if (socket) return socket;
  const url = process.env.NEXT_PUBLIC_WS_URL || '';
  socket = io(url, { path: '/api/socket' });
  return socket;
}


