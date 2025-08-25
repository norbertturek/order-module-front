import { notFound } from 'next/navigation';
import { OrderDetails } from '@/components/OrderDetails';

interface OrderPageProps {
  params: {
    id: string;
  };
}

export default function OrderPage({ params }: OrderPageProps) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <a
          href="/"
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          ← Back to Dashboard
        </a>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">
          Order Details
        </h1>
      </div>
      
      <OrderDetails orderId={params.id} />
    </div>
  );
}
