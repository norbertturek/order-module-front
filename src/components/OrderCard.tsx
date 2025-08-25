'use client';

import { useState } from 'react';
import { Order, OrderStatus } from '@/lib/types';
import { StatusBadge } from './StatusBadge';

interface OrderCardProps {
  order: Order;
  onStatusUpdate: (orderId: string, status: OrderStatus) => void;
}

const STATUS_OPTIONS: OrderStatus[] = [
  'PENDING',
  'PAID',
  'CANCELLED'
];

export function OrderCard({ order, onStatusUpdate }: OrderCardProps) {
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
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

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md hover:border-gray-200 transition-all duration-200">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Order #{order.orderId}
          </h3>
          <p className="text-sm text-gray-500">
            Request ID: {order.requestId}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          <div className="relative">
            <button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Change status"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
            
            {showStatusMenu && (
              <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                {STATUS_OPTIONS.map((status) => (
                  <button
                    key={status}
                    onClick={() => {
                      onStatusUpdate(order.orderId, status);
                      setShowStatusMenu(false);
                    }}
                    className={`
                      w-full text-left px-3 py-2 text-sm hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg transition-colors
                      ${order.status === status ? 'bg-blue-50 text-blue-700' : 'text-gray-700'}
                    `}
                  >
                    {status}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-1">Buyer</h4>
          <p className="text-sm text-gray-900">{order.buyer?.name || 'N/A'}</p>
          <p className="text-sm text-gray-600">{order.buyer?.email || 'N/A'}</p>
        </div>
        
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-1">Order Info</h4>
          <p className="text-sm text-gray-900">Total: {formatCurrency(order.total)}</p>
          <p className="text-sm text-gray-600">Created: {formatDate(order.createdAt)}</p>
        </div>
      </div>

      {/* Items */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Items ({order.items?.length || 0})</h4>
        <div className="space-y-2">
          {order.items?.map((item, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-900 font-medium">
                {item.sku} <span className="text-gray-500 font-normal">(qty: {item.qty})</span>
              </span>
              <span className="text-sm text-gray-700 font-semibold">
                {formatCurrency(item.price * item.qty)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Attachment */}
      {order.attachment && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Attachment</h4>
          <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </div>
            <div className="flex-1">
              <span className="text-sm text-blue-900 font-medium">{order.attachment?.filename}</span>
              <span className="text-xs text-blue-600 ml-2">
                ({((order.attachment?.size || 0) / 1024).toFixed(1)} KB)
              </span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
