'use client';
import { useState, useEffect, useCallback } from 'react';
import { useWebSocket } from './useWebSocket';
import { api } from '@/lib/api';
import { Order, OrderStatus } from '@/lib/types';

interface UseOrdersHook {
  orders: Order[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

export const useOrders = (tenantId: string): UseOrdersHook => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { socket, isConnected, joinRoom } = useWebSocket();

  // Fetch orders from API
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.listOrders();
      setOrders(response.orders);
      setError(null);
    } catch (err) {
      setError('Failed to fetch orders');
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Update order status
  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await api.updateOrderStatus(orderId, { status });

      // Optimistic update
      setOrders(prev => 
        prev.map(order => 
          order.orderId === orderId 
            ? { ...order, status: status as Order['status'] }
            : order
        )
      );
    } catch (err) {
      console.error('Error updating order status:', err);
      throw err;
    }
  };

  // WebSocket event handling z proper cleanup
  useEffect(() => {
    if (socket && isConnected) {
      // Join room
      joinRoom(tenantId);

      // Create new handler
      const handleOrderUpdate = (data: any) => {
        console.log('🔍 WebSocket received event: "order.updated"');
        console.log('📡 RAW EVENT:', data);
        
        const { orderId, status, type } = data.payload || data;
        
        if (type === 'created') {
          console.log('🆕 New order created:', orderId);
          fetchOrders();
        } else {
          console.log('🔄 Order status updated:', orderId, '->', status);
          setOrders(prev => 
            prev.map(order => 
              order.orderId === orderId 
                ? { ...order, status: status as Order['status'] }
                : order
            )
          );
        }
      };

      // Add listener
      socket.on('order.updated', handleOrderUpdate);

      // Cleanup function
      return () => {
        console.log('🧹 Removing order.updated listener');
        socket.off('order.updated', handleOrderUpdate);
      };
    }
  }, [socket, isConnected, tenantId, joinRoom, fetchOrders]);

  // Initial fetch
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return {
    orders,
    loading,
    error,
    refetch: fetchOrders,
    updateOrderStatus,
  };
};
