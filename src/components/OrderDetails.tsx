'use client';

import { useState, useEffect } from 'react';
import { Order, OrderStatus } from '@/lib/types';
import { api } from '@/lib/api';
import { useWebSocket } from './WebSocketProvider';
import { useNotifications } from './NotificationProvider';
import { StatusBadge } from './StatusBadge';

interface OrderDetailsProps {
  orderId: string;
}

const STATUS_OPTIONS: OrderStatus[] = [
  'PENDING',
  'PAID',
  'CANCELLED'
];

export function OrderDetails({ orderId }: OrderDetailsProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  
  const { onOrderUpdate } = useWebSocket();
  const { addNotification } = useNotifications();

  // Load order details
  const loadOrder = async () => {
    try {
      setLoading(true);
      const orderData = await api.getOrder(orderId);
      setOrder(orderData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  // Handle status update
  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    if (!order) return;
    
    try {
      setUpdating(true);
      const updatedOrder = await api.updateOrderStatus(order.orderId, { status: newStatus });
      setOrder(updatedOrder);
      
      addNotification({
        type: 'success',
        title: 'Status Updated',
        message: `Order status changed to ${newStatus}`,
      });
    } catch (err) {
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update order status',
      });
    } finally {
      setUpdating(false);
    }
  };

  // Setup WebSocket listener for real-time updates
  useEffect(() => {
    onOrderUpdate((updatedOrder) => {
      if (updatedOrder.orderId === orderId) {
        setOrder(updatedOrder);
        addNotification({
          type: 'info',
          title: 'Order Updated',
          message: `Order status changed to ${updatedOrder.status}`,
        });
      }
    });
  }, [orderId, onOrderUpdate, addNotification]);

  // Initial load
  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return <OrderDetailsSkeleton />;
  }

  if (error || !order) {
    return (
      <div className="bg-white rounded-lg shadow p-6 text-center">
        <div className="text-red-600 mb-2">Error loading order</div>
        <p className="text-gray-600 mb-4">{error || 'Order not found'}</p>
        <button
          onClick={loadOrder}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Order Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Order #{order.orderId}
            </h2>
            <p className="text-sm text-gray-500">
              Request ID: {order.requestId}
            </p>
            <p className="text-sm text-gray-500">
              Tenant: {order.tenantId}
            </p>
          </div>
          <StatusBadge status={order.status} className="text-base px-3 py-1" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Order Information</h3>
            <dl className="space-y-1">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">Created:</dt>
                <dd className="text-sm text-gray-900">{formatDate(order.createdAt)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">Updated:</dt>
                <dd className="text-sm text-gray-900">{formatDate(order.updatedAt)}</dd>
              </div>
              <div className="flex justify-between font-medium">
                <dt className="text-sm text-gray-600">Total:</dt>
                <dd className="text-sm text-gray-900">{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Buyer Information</h3>
            <dl className="space-y-1">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">Name:</dt>
                <dd className="text-sm text-gray-900">{order.buyer.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">Email:</dt>
                <dd className="text-sm text-gray-900">{order.buyer.email}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Status Management */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Update Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              onClick={() => handleStatusUpdate(status)}
              disabled={updating || order.status === status}
              className={`
                px-4 py-2 text-sm font-medium rounded-md border transition-colors
                ${order.status === status
                  ? 'bg-blue-50 border-blue-200 text-blue-700 cursor-not-allowed'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }
                ${updating ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Order Items */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Order Items ({order.items.length})
        </h3>
        <div className="overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SKU
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Unit Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {order.items.map((item, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.sku}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.qty}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatCurrency(item.price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(item.price * item.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50">
              <tr>
                <td colSpan={3} className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                  Total:
                </td>
                <td className="px-6 py-4 text-sm font-bold text-gray-900">
                  {formatCurrency(order.total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Attachment */}
      {order.attachment && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Attachment</h3>
          <div className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
            <div className="flex-shrink-0">
              <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {order.attachment.filename}
              </p>
              <p className="text-sm text-gray-500">
                {order.attachment.contentType} • {(order.attachment.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <div className="flex-shrink-0">
              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderDetailsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6 animate-pulse">
        <div className="flex justify-between items-start mb-4">
          <div className="space-y-2">
            <div className="h-6 bg-gray-200 rounded w-48"></div>
            <div className="h-4 bg-gray-200 rounded w-32"></div>
          </div>
          <div className="h-6 bg-gray-200 rounded w-20"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-24"></div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-24"></div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
