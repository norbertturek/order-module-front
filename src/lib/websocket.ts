import { io, Socket } from 'socket.io-client';
import { WebSocketMessage, Order } from './types';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';

export class WebSocketClient {
  private socket: Socket | null = null;
  private token: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.token = token;
      
      console.log('🔗 Connecting to WebSocket with token:', token ? `${token.substring(0, 20)}...` : 'NO TOKEN');
      
      this.socket = io(WS_URL, {
        query: { token },
        transports: ['websocket'],
        timeout: 10000,
      });
      
      console.log('📡 WebSocket connection initiated with query:', { hasToken: !!token });

      this.socket.on('connect', () => {
        console.log('WebSocket connected');
        
        // Join the tenant room immediately after connection
        const tenantId = 't-123'; // Should match backend expectation
        if (this.socket) {
          this.socket.emit('join-room', { tenantId });
          console.log(`🏠 Joining tenant room: tenant:${tenantId}`);
        }
        
        this.reconnectAttempts = 0;
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        reject(error);
      });

      this.socket.on('disconnect', (reason) => {
        console.log('WebSocket disconnected:', reason);
        this.handleReconnect();
      });

      // Listen for ALL events to debug what the backend is actually sending
      this.socket.onAny((eventName, ...args) => {
        console.log(`🔍 WebSocket received event: "${eventName}"`, args);
      });

      // Listen for room join confirmation
      this.socket.on('room-joined', (data) => {
        console.log('✅ Successfully joined room:', data);
      });

      this.socket.on('room-join-error', (error) => {
        console.error('❌ Failed to join room:', error);
      });
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  onOrderUpdate(callback: (order: Order) => void): void {
    if (!this.socket) {
      console.warn('WebSocket not connected, cannot register order.updated listener');
      return;
    }
    
    console.log('Registering order.updated listener');
    this.socket.on('order.updated', (data: any) => {
      console.log('Received order.updated event:', data);
      // Backend sends { payload: { orderId, status } }
      if (data.payload) {
        callback(data.payload);
      } else {
        callback(data);
      }
    });
  }

  onOrderCreated(callback: (order: Order) => void): void {
    if (!this.socket) {
      console.warn('WebSocket not connected, cannot register order.created listener');
      return;
    }
    
    console.log('Registering order.created listener');
    // Listen for both possible event names
    this.socket.on('order.created', (data: any) => {
      console.log('Received order.created event:', data);
      if (data.payload) {
        callback(data.payload);
      } else {
        callback(data);
      }
    });
    
    // Also listen for order.updated events that might include new orders
    this.socket.on('order.updated', (data: any) => {
      console.log('Received order.updated event (checking if new):', data);
      if (data.payload) {
        callback(data.payload);
      } else {
        callback(data);
      }
    });
  }

  offOrderUpdate(): void {
    if (!this.socket) return;
    this.socket.off('order.updated');
  }

  offOrderCreated(): void {
    if (!this.socket) return;
    this.socket.off('order.created');
  }

  private handleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      if (this.token) {
        this.connect(this.token).catch(console.error);
      }
    }, delay);
  }
}

// Export singleton instance
export const wsClient = new WebSocketClient();
