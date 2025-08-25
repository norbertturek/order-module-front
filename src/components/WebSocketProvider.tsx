'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { wsClient } from '@/lib/websocket';
import { api } from '@/lib/api';
import { Order } from '@/lib/types';

interface WebSocketContextType {
  connected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  onOrderUpdate: (callback: (order: Order) => void) => void;
  onOrderCreated: (callback: (order: Order) => void) => void;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
}

interface WebSocketProviderProps {
  children: React.ReactNode;
}

export function WebSocketProvider({ children }: WebSocketProviderProps) {
  const [connected, setConnected] = useState(false);

  const connect = async () => {
    try {
      console.log('🔌 Attempting to connect to WebSocket...');
      
      // Get JWT token for WebSocket authentication
      const tokenResponse = await api.getToken({
        tenantId: 't-123',
        userId: 'user-456'
      });
      console.log('🔑 Got WebSocket token:', tokenResponse.token ? 'Token received' : 'No token');
      console.log('🔍 Token details:', { 
        hasToken: !!tokenResponse.token,
        tokenLength: tokenResponse.token?.length || 0,
        tokenStart: tokenResponse.token?.substring(0, 20) + '...'
      });

      // Connect to WebSocket with token
      await wsClient.connect(tokenResponse.token);
      console.log('✅ WebSocket connected successfully');
      setConnected(true);
    } catch (error) {
      console.error('❌ Failed to connect to WebSocket:', error);
      setConnected(false);
      
      // Check if it's a token error
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch')) {
          console.warn('🚫 CORS error detected. Make sure the backend allows requests from http://localhost:3001');
        } else if (error.message.includes('Unauthorized') || error.message.includes('401')) {
          console.warn('🔐 Authentication error - JWT token might be invalid');
        }
      }
    }
  };

  const disconnect = () => {
    wsClient.disconnect();
    setConnected(false);
  };

  const onOrderUpdate = (callback: (order: Order) => void) => {
    wsClient.onOrderUpdate(callback);
  };

  const onOrderCreated = (callback: (order: Order) => void) => {
    wsClient.onOrderCreated(callback);
  };

  // Auto-connect on mount
  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, []);

  const value: WebSocketContextType = {
    connected,
    connect,
    disconnect,
    onOrderUpdate,
    onOrderCreated,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}
