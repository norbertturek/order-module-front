'use client';
import { useOrders } from '@/hooks/useOrders';
import { OrderCard } from './OrderCard';
import { useNotifications } from './NotificationProvider';
import { OrderStatus } from '@/lib/types';

interface OrdersListProps {
  filters?: {
    status: string;
    buyerEmail: string;
    dateFrom: string;
    dateTo: string;
  };
}

export function OrdersList({ filters }: OrdersListProps) {
  const tenantId = 't-123'; // Your tenant ID
  const { orders, loading, error, updateOrderStatus } = useOrders(tenantId);
  const { addNotification } = useNotifications();

  // Handle order status updates
  const handleStatusUpdate = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      addNotification({
        type: 'success',
        title: 'Status Updated',
        message: `Order ${orderId} status changed to ${newStatus}`,
      });
    } catch (err) {
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update order status',
      });
    }
  };

  if (loading && (!orders || orders.length === 0)) {
    return <OrdersListSkeleton />;
  }

  if (error && (!orders || orders.length === 0)) {
    return (
      <div className="p-6 text-center">
        <div className="text-red-600 mb-2">Error loading orders</div>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="p-6 text-center">
        <div className="text-gray-500 mb-2">No orders found</div>
        <p className="text-gray-400">Create your first order to get started</p>
        <a
          href="/orders/new"
          className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Create Order
        </a>
      </div>
    );
  }

  return (
    <div>
      {/* Orders Grid */}
      <div className="p-6 space-y-4">
        {orders?.map((order, index) => (
          <OrderCard
            key={order.orderId || `order-${index}`}
            order={order}
            onStatusUpdate={handleStatusUpdate}
          />
        ))}
      </div>
    </div>
  );
}

function OrdersListSkeleton() {
  return (
    <div className="p-6">
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-6 bg-gray-200 rounded w-20"></div>
            </div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded w-1/3"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/4"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
