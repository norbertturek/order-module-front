# Order Management Frontend

Next.js frontend application for testing and showcasing the order management backend with CQRS + realtime notifications.

## Features

✅ **Order Dashboard** - List orders with real-time updates  
✅ **Order Creation** - Form with file upload support  
✅ **WebSocket Integration** - Live notifications for status changes  
✅ **Responsive UI** - Mobile-first design with Tailwind CSS  
✅ **File Upload** - Presigned URL flow for attachments  
✅ **Status Management** - Update order status with optimistic UI  

## Tech Stack

- **Next.js 15** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Socket.io-client** for WebSocket connections
- **React Hook Form** with Zod validation
- **SWR** for API state management

## Prerequisites

Make sure the backend is running on `http://localhost:3000`. See the backend README for setup instructions.

## Installation

```bash
# Install dependencies
npm install

# Create environment file (optional)
cp .env.example .env.local

# Start development server
npm run dev
```

The frontend will run on `http://localhost:3001`

## Environment Variables

Create a `.env.local` file with:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_WS_URL=http://localhost:3000
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Dashboard - orders list
│   ├── orders/
│   │   ├── new/page.tsx      # Create order form
│   │   └── [id]/page.tsx     # Order details
│   └── layout.tsx            # Root layout with providers
├── components/
│   ├── OrdersList.tsx        # Orders list with real-time updates
│   ├── OrderForm.tsx         # Order creation form
│   ├── OrderCard.tsx         # Order display component
│   ├── FileUpload.tsx        # File upload with drag & drop
│   ├── StatusBadge.tsx       # Status display component
│   ├── WebSocketProvider.tsx # WebSocket context provider
│   └── NotificationProvider.tsx # Toast notifications
├── lib/
│   ├── api.ts                # API client
│   ├── websocket.ts          # WebSocket client
│   └── types.ts              # TypeScript definitions
```

## Usage

### 1. Dashboard
- View all orders with real-time updates
- Filter by status, buyer email, date range
- Update order status directly from the list
- Navigate to order details

### 2. Create Order
- Fill out buyer information
- Add multiple order items
- Upload optional attachment
- Submit with optimistic UI updates

### 3. Order Details
- View complete order information
- Update status with real-time sync
- Download attachments
- Real-time status updates via WebSocket

### 4. Real-time Features
- Automatic WebSocket connection on page load
- Live notifications for order updates
- Optimistic UI updates for better UX
- Connection status indicator

## API Integration

The frontend integrates with these backend endpoints:

- `POST /api/orders` - Create order (idempotent)
- `GET /api/orders` - List orders with filters
- `PUT /api/orders/{id}/status` - Update order status
- `POST /api/uploads/presign` - Get presigned upload URL
- `POST /api/auth/token` - Get JWT for WebSocket auth

## WebSocket Events

The application listens for these WebSocket events:

- `order.created` - New order created
- `order.updated` - Order status changed

## Testing Scenarios

1. **Create Order** - Test idempotency with same requestId
2. **File Upload** - Test presigned URL flow
3. **Real-time Updates** - Change status via curl, see live updates
4. **Filters** - Test status, email, date filters
5. **Responsive Design** - Test on mobile devices

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## Architecture Notes

- **Multi-tenant**: All API calls include tenantId "t-123"
- **Optimistic UI**: Status updates show immediately
- **Error Handling**: Toast notifications for all errors
- **Loading States**: Skeleton loaders and spinners
- **WebSocket**: Auto-reconnect with exponential backoff

This frontend provides a complete testing interface for the CQRS + realtime backend system!
