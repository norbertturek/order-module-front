import { OrderForm } from '@/components/OrderForm';

export default function NewOrderPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Create New Order</h1>
        <p className="text-gray-600">Fill out the form below to create a new order</p>
      </div>
      
      <div className="bg-white rounded-lg shadow p-6">
        <OrderForm />
      </div>
    </div>
  );
}
