import { 
  CreateOrderRequest, 
  ListOrdersParams, 
  ListOrdersResponse, 
  UpdateOrderStatusRequest,
  PresignedUrlRequest,
  PresignedUrlResponse,
  AuthTokenRequest,
  AuthTokenResponse,
  Order
} from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch {
        // If response is not JSON, use status text
      }
      throw new Error(errorMessage);
    }

    // Handle empty responses
    const text = await response.text();
    if (!text) {
      return {} as T;
    }

    try {
      return JSON.parse(text);
    } catch {
      throw new Error('Invalid JSON response from server');
    }
  }

  private async uploadFile(url: string, file: File): Promise<void> {
    const response = await fetch(url, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }
  }

  // Auth endpoints
  async getToken(data: AuthTokenRequest): Promise<AuthTokenResponse> {
    return this.request<AuthTokenResponse>('/api/auth/token', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Orders endpoints
  async createOrder(data: CreateOrderRequest): Promise<Order> {
    console.log('🚀 Creating order:', data);
    const response = await this.request<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    console.log('✅ Order created:', response);
    return response;
  }

  async listOrders(params: ListOrdersParams = {}): Promise<ListOrdersResponse> {
    const searchParams = new URLSearchParams();
    
    // Add tenantId for multi-tenant support
    searchParams.append('tenantId', 't-123');
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, value.toString());
      }
    });

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/api/orders?${queryString}` : '/api/orders?tenantId=t-123';
    
    console.log('🔍 API Request:', `${this.baseUrl}${endpoint}`);
    
    const response = await this.request<any>(endpoint);
    
    console.log('📦 API Response:', response);
    console.log('📦 Response type:', typeof response);
    console.log('📦 Is array:', Array.isArray(response));
    
    // Handle different backend response formats
    if (Array.isArray(response)) {
      // If backend returns array directly
      console.log('✅ Using array format, orders count:', response.length);
      return {
        orders: response,
        pagination: {
          page: params.page || 1,
          limit: params.limit || 10,
          total: response.length,
          totalPages: Math.ceil(response.length / (params.limit || 10))
        }
      };
    } else if (response && response.items) {
      // Backend returns {items: [...], page, limit, total} format
      console.log('✅ Using items format, orders count:', response.items.length);
      
      // Transform backend format to frontend format
      const transformedOrders = response.items.map((item: any) => ({
        orderId: item.orderId,
        requestId: item.requestId || `req_${item.orderId}`,
        status: item.status,
        createdAt: item.createdAt,
        total: item.total,
        buyer: {
          email: item.buyerEmail,
          name: item.buyerName || item.buyerEmail.split('@')[0] // Use email prefix as fallback name
        },
        items: item.items || [],
        attachment: item.attachment
      }));
      
      return {
        orders: transformedOrders,
        pagination: {
          page: response.page || 1,
          limit: response.limit || 10,
          total: response.total || response.items.length,
          totalPages: Math.ceil((response.total || response.items.length) / (response.limit || 10))
        }
      };
    } else if (response && response.orders) {
      // If backend returns object with orders array
      console.log('✅ Using orders format, orders count:', response.orders.length);
      return response;
    } else {
      // Fallback - empty response
      console.log('⚠️ Using fallback - empty response');
      return {
        orders: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0
        }
      };
    }
  }

  async getOrder(orderId: string): Promise<Order> {
    return this.request<Order>(`/api/orders/${orderId}`);
  }

  async updateOrderStatus(
    orderId: string, 
    data: UpdateOrderStatusRequest
  ): Promise<Order> {
    console.log('🔄 Updating order status:', { orderId, data });
    
    // Add tenantId to the request body
    const requestBody = {
      ...data,
      tenantId: 't-123'
    };
    
    try {
      const response = await this.request<Order>(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify(requestBody),
      });
      console.log('✅ Status updated:', response);
      return response;
    } catch (error) {
      console.error('❌ Status update failed:', error);
      throw error;
    }
  }

  // Upload endpoints
  async getPresignedUrl(data: PresignedUrlRequest): Promise<PresignedUrlResponse> {
    return this.request<PresignedUrlResponse>('/api/uploads/presign', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        tenantId: 't-123', // Add tenantId for multi-tenant support
      }),
    });
  }

  async uploadFileWithPresignedUrl(file: File): Promise<string> {
    // Step 1: Get presigned URL
    const presignedData = await this.getPresignedUrl({
      filename: file.name,
      contentType: file.type,
      size: file.size,
    });

    // Step 2: Upload file to presigned URL
    await this.uploadFile(presignedData.uploadUrl, file);

    // Step 3: Return storage key for order creation
    return presignedData.storageKey;
  }
}

// Export singleton instance
export const api = new ApiClient();

// Export class for testing
export { ApiClient };
