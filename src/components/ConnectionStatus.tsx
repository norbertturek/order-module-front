'use client';

import { useWebSocket } from './WebSocketProvider';

export function ConnectionStatus() {
  const { connected } = useWebSocket();

  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-2.5 h-2.5 rounded-full ${
          connected ? 'bg-emerald-400' : 'bg-rose-400'
        }`}
      />
      <span className={`text-sm font-medium ${
        connected ? 'text-emerald-700' : 'text-rose-700'
      }`}>
        {connected ? 'Connected' : 'Disconnected'}
      </span>
    </div>
  );
}
