'use client';

import { Suspense, useState } from 'react';
import { OrdersList } from '@/components/OrdersList';
import { OrdersFilters } from '@/components/OrdersFilters';
import { ConnectionStatus } from '@/components/ConnectionStatus';
import { WebSocketDebug } from '@/components/WebSocketDebug';

export default function Home() {
  const [filters, setFilters] = useState({
    status: '',
    buyerEmail: '',
    dateFrom: '',
    dateTo: '',
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders Dashboard</h1>
          <p className="text-gray-600">Manage and monitor your orders in real-time</p>
        </div>
        <ConnectionStatus />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Filters</h2>
        <OrdersFilters onFiltersChange={setFilters} />
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Orders</h2>
        </div>
        <Suspense fallback={<OrdersListSkeleton />}>
          <OrdersList filters={filters} />
        </Suspense>
      </div>
      
      {/* WebSocket Debug Component */}
      <WebSocketDebug />
    </div>
  );
}

function OrdersListSkeleton() {
  return (
    <div className="p-6">
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="flex items-center space-x-4">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/6"></div>
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/6"></div>
              <div className="h-4 bg-gray-200 rounded w-1/6"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
