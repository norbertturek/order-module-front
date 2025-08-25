'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface WebSocketHook {
  socket: Socket | null;
  isConnected: boolean;
  joinRoom: (tenantId: string) => void;
}

export const useWebSocket = (serverUrl: string = 'http://localhost:3000'): WebSocketHook => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const cleanup = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (socketRef.current) {
      console.log('🧹 Cleaning up WebSocket connection:', socketRef.current.id);
      socketRef.current.removeAllListeners();
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    
    setSocket(null);
    setIsConnected(false);
  }, []);

  useEffect(() => {
    // Cleanup any existing connection
    cleanup();

    console.log('🔌 Creating new WebSocket connection...');
    const newSocket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      forceNew: true, // Force new connection
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    // Connection handlers
    newSocket.on('connect', () => {
      console.log('✅ WebSocket connected:', newSocket.id);
      setIsConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('❌ WebSocket disconnected:', reason);
      setIsConnected(false);
      
      // Auto-reconnect tylko jeśli nie był to manual disconnect
      if (reason !== 'io client disconnect') {
        reconnectTimeoutRef.current = setTimeout(() => {
          console.log('🔄 Attempting to reconnect...');
          newSocket.connect();
        }, 3000);
      }
    });

    newSocket.on('connect_error', (error) => {
      console.error('❌ WebSocket connection error:', error);
      setIsConnected(false);
    });

    newSocket.on('room-joined', (data) => {
      console.log('✅ Successfully joined room:', data.room);
    });

    // Cleanup on unmount lub dependency change
    return cleanup;
  }, [serverUrl, cleanup]);

  const joinRoom = useCallback((tenantId: string) => {
    if (socket && isConnected) {
      console.log(`🏠 Joining tenant room: tenant:${tenantId}`);
      socket.emit('join-room', { tenantId });
    } else {
      console.warn('⚠️ Cannot join room - socket not connected');
    }
  }, [socket, isConnected]);

  return { socket, isConnected, joinRoom };
};
