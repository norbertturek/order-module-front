'use client';

import { useEffect, useState } from 'react';
import { useWebSocket } from './WebSocketProvider';
import { wsClient } from '@/lib/websocket';

export function WebSocketDebug() {
  const { connected } = useWebSocket();
  const [debugInfo, setDebugInfo] = useState({
    connected: false,
    url: '',
    events: [] as string[]
  });

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';
    
    setDebugInfo(prev => ({
      ...prev,
      connected: wsClient.isConnected(),
      url: wsUrl
    }));

    // Add event logging
    const addEvent = (event: string) => {
      console.log('WebSocket Debug:', event);
      setDebugInfo(prev => ({
        ...prev,
        events: [...prev.events.slice(-9), `${new Date().toLocaleTimeString()}: ${event}`]
      }));
    };

    // Test WebSocket events and add listeners to monitor all events
    const testInterval = setInterval(() => {
      addEvent(`Connection status: ${wsClient.isConnected() ? 'Connected' : 'Disconnected'}`);
    }, 5000);

    // Add test listeners to see if events are being received
    wsClient.onOrderCreated((order) => {
      addEvent(`🟢 ORDER CREATED: ${order.orderId || 'unknown'}`);
    });

    wsClient.onOrderUpdate((order) => {
      addEvent(`🔄 ORDER UPDATED: ${order.orderId || 'unknown'} -> ${order.status || 'unknown'}`);
    });

    // Add a direct socket listener to catch any events
    const socket = (wsClient as any).socket;
    if (socket) {
      const originalOnAny = socket.onAny;
      socket.onAny = (eventName: string, ...args: any[]) => {
        addEvent(`📡 RAW EVENT: ${eventName}`);
        if (originalOnAny) {
          originalOnAny.call(socket, eventName, ...args);
        }
      };
    }

    addEvent('WebSocket listeners registered');

    return () => clearInterval(testInterval);
  }, []);

  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  const testWebSocket = () => {
    console.log('🔧 Testing WebSocket connection...');
    if (wsClient.isConnected()) {
      console.log('✅ WebSocket is connected');
      // Try to emit a test event to see if backend responds
      const socket = (wsClient as any).socket;
      if (socket) {
        console.log('📤 Sending test-event to backend...');
        socket.emit('test-event', { message: 'Frontend test', timestamp: Date.now() });
        
        // Also try to manually trigger an order update event for testing
        console.log('📤 Sending manual order.updated event test...');
        socket.emit('order.updated', { orderId: 'test-123', status: 'TEST' });
        
        setDebugInfo(prev => ({
          ...prev,
          events: [...prev.events.slice(-9), `${new Date().toLocaleTimeString()}: Sent test events to backend`]
        }));
      }
    } else {
      console.log('❌ WebSocket is not connected');
      setDebugInfo(prev => ({
        ...prev,
        events: [...prev.events.slice(-9), `${new Date().toLocaleTimeString()}: WebSocket not connected!`]
      }));
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-gray-900 text-white p-4 rounded-lg text-xs max-w-sm">
      <h4 className="font-bold mb-2">WebSocket Debug</h4>
      <div className="space-y-2">
        <div>Status: <span className={connected ? 'text-green-400' : 'text-red-400'}>{connected ? 'Connected' : 'Disconnected'}</span></div>
        <div>URL: {debugInfo.url}</div>
        <button 
          onClick={testWebSocket}
          className="px-2 py-1 bg-blue-600 rounded text-xs hover:bg-blue-700"
        >
          Test Connection
        </button>
        <div>Recent Events:</div>
        <div className="max-h-24 overflow-y-auto text-xs bg-gray-800 p-2 rounded">
          {debugInfo.events.length === 0 ? (
            <div className="text-gray-400">No events received</div>
          ) : (
            debugInfo.events.map((event, i) => (
              <div key={i} className="mb-1">{event}</div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
