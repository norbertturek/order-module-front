'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useNotifications } from './NotificationProvider';
import { FileUpload } from '@/components/FileUpload';
import { CreateOrderRequest } from '@/lib/types';

const orderSchema = z.object({
  buyer: z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Valid email is required'),
  }),
  items: z.array(z.object({
    sku: z.string().min(1, 'SKU is required'),
    qty: z.number().min(1, 'Quantity must be at least 1'),
    price: z.number().min(0.01, 'Price must be greater than 0'),
  })).min(1, 'At least one item is required'),
  attachment: z.instanceof(File).optional(),
});

type FormData = z.infer<typeof orderSchema>;

export function OrderForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const router = useRouter();
  const { addNotification } = useNotifications();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      buyer: { name: '', email: '' },
      items: [{ sku: '', qty: 1, price: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const watchedItems = watch('items');
  const total = watchedItems.reduce((sum, item) => sum + (item.qty * item.price), 0);

  const onSubmit = async (data: FormData) => {
    try {
      setIsSubmitting(true);

      let storageKey: string | undefined;

      // Upload file if present
      if (uploadedFile) {
        storageKey = await api.uploadFileWithPresignedUrl(uploadedFile);
      }

      // Create order request
      const orderRequest: CreateOrderRequest = {
        requestId: uuidv4(),
        tenantId: 't-123',
        buyer: data.buyer,
        items: data.items,
        ...(storageKey && uploadedFile && {
          attachment: {
            storageKey,
            filename: uploadedFile.name,
            contentType: uploadedFile.type,
            size: uploadedFile.size
          }
        }),
      };

      console.log('🚀 Creating order with data:', orderRequest);
      const response = await api.createOrder(orderRequest);
      console.log('✅ Order created successfully:', response);

      addNotification({
        type: 'success',
        title: 'Order Created',
        message: `Order ${response.orderId} has been created successfully`,
      });

      // Reset form
      reset();
      append({ sku: '', qty: 1, price: 0 });
      
      // Redirect to dashboard
      router.push('/');

    } catch (error) {
      console.error('Failed to create order:', error);
      addNotification({
        type: 'error',
        title: 'Order Creation Failed',
        message: error instanceof Error ? error.message : 'Failed to create order',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Buyer Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Buyer Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name *
            </label>
            <input
              {...register('buyer.name')}
              type="text"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
              placeholder="Enter buyer name"
            />
            {errors.buyer?.name && (
              <p className="mt-1 text-sm text-red-600">{errors.buyer.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              {...register('buyer.email')}
              type="email"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
              placeholder="Enter buyer email"
            />
            {errors.buyer?.email && (
              <p className="mt-1 text-sm text-red-600">{errors.buyer.email.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Order Items</h3>
          <button
            type="button"
            onClick={() => append({ sku: '', qty: 1, price: 0 })}
            className="inline-flex items-center gap-1 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Item
          </button>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    SKU *
                  </label>
                  <input
                    {...register(`items.${index}.sku`)}
                    type="text"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
                    placeholder="Product SKU"
                  />
                  {errors.items?.[index]?.sku && (
                    <p className="mt-1 text-sm text-red-600">{errors.items[index]?.sku?.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity *
                  </label>
                  <input
                    {...register(`items.${index}.qty`, { valueAsNumber: true })}
                    type="number"
                    min="1"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
                  />
                  {errors.items?.[index]?.qty && (
                    <p className="mt-1 text-sm text-red-600">{errors.items[index]?.qty?.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price *
                  </label>
                  <input
                    {...register(`items.${index}.price`, { valueAsNumber: true })}
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
                    placeholder="0.00"
                  />
                  {errors.items?.[index]?.price && (
                    <p className="mt-1 text-sm text-red-600">{errors.items[index]?.price?.message}</p>
                  )}
                </div>
              </div>
              
              {fields.length > 1 && (
                <div className="flex justify-end pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:text-red-800 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Remove Item
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {errors.items && (
          <p className="text-sm text-red-600">{errors.items.message}</p>
        )}
      </div>

      {/* Order Total */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-6 rounded-xl">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-900">Order Total:</span>
          <span className="text-2xl font-bold text-blue-600">
            ${total.toFixed(2)}
          </span>
        </div>
      </div>

      {/* File Upload */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Attachment (Optional)</h3>
        <FileUpload
          onFileSelect={setUploadedFile}
          selectedFile={uploadedFile}
        />
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="px-6 py-2.5 text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-8 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          {isSubmitting ? 'Creating Order...' : 'Create Order'}
        </button>
      </div>
    </form>
  );
}
