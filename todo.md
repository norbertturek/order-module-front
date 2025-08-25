
# Frontend Next.js - Wymagania i specyfikacja

Oto kompletna specyfikacja frontendu do testowania i prezentacji backendu:

## **Tech Stack**
- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS** (szybkie stylowanie)
- **Socket.io-client** (WebSocket)
- **React Hook Form** (formularze)
- **SWR/TanStack Query** (cache API calls)

## **Struktura aplikacji**

```
apps/web/
├── app/
│   ├── page.tsx              # Dashboard - lista zamówień
│   ├── orders/
│   │   ├── new/page.tsx      # Formularz nowego zamówienia
│   │   └── [id]/page.tsx     # Szczegóły zamówienia
│   ├── layout.tsx            # Layout z WebSocket provider
│   └── globals.css
├── components/
│   ├── OrdersList.tsx        # Lista z filtrami i paginacją
│   ├── OrderForm.tsx         # Formularz tworzenia
│   ├── OrderCard.tsx         # Karta zamówienia
│   ├── FileUpload.tsx        # Upload z presigned URL
│   ├── StatusBadge.tsx       # Badge statusu
│   └── RealtimeNotifications.tsx
├── hooks/
│   ├── useWebSocket.tsx      # WebSocket hook
│   ├── useOrders.tsx         # API calls hook
│   └── useAuth.tsx           # JWT token hook
├── lib/
│   ├── api.ts                # API client
│   ├── websocket.ts          # WebSocket client
│   └── types.ts              # TypeScript types
└── package.json
```

## **Kluczowe komponenty**

### **1. Dashboard (główna strona)**
- **Lista zamówień** z SSR (Server-Side Rendering)
- **Filtry**: status, email kupującego, zakres dat
- **Paginacja**: poprzednia/następna strona
- **Realtime updates**: automatyczne odświeżanie przy WebSocket events
- **Przyciski akcji**: zmiana statusu, szczegóły

### **2. Formularz nowego zamówienia**
- **Walidacja**: wszystkie pola wymagane
- **Upload pliku**: presigned URL flow
- **Preview**: podgląd przed wysłaniem
- **Optimistic UI**: pokazuje zamówienie od razu (status PENDING)
- **Error handling**: obsługa błędów walidacji

### **3. WebSocket Integration**
- **Auto-connect** przy załadowaniu strony
- **JWT authentication** (token z `/api/auth/token`)
- **Toast notifications** przy zmianie statusu
- **Live status updates** w liście zamówień
- **Connection status indicator**

### **4. File Upload Flow**
1. Wybór pliku → walidacja (typ, rozmiar)
2. Wywołanie `POST /api/uploads/presign`
3. Upload pliku na presigned URL (PUT)
4. Dodanie `storageKey` do formularza zamówienia
5. Wysłanie `POST /api/orders`

## **Funkcjonalności do zaimplementowania**

### **Strona główna (`/`)**
```typescript
// Funkcjonalności:
- SSR lista zamówień (pierwszy load)
- Filtry: status, buyerEmail, dateRange
- Paginacja z URL params (?page=1&status=PENDING)
- WebSocket subscription dla realtime updates
- Przyciski: "Nowe zamówienie", "Zmień status"
```

### **Nowe zamówienie (`/orders/new`)**
```typescript
// Formularz:
- requestId (auto-generated UUID)
- tenantId (hardcoded "t-123" dla testów)
- buyer: { email, name }
- items: [{ sku, qty, price }] (dynamiczne dodawanie)
- attachment (opcjonalny upload)

// Flow:
1. Wypełnienie formularza
2. Upload pliku (jeśli jest)
3. POST /api/orders
4. Redirect na główną + toast success
5. Optimistic update w liście
```

### **WebSocket Hook**
```typescript
// useWebSocket.tsx
const useWebSocket = () => {
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  
  useEffect(() => {
    // 1. Pobierz JWT token z /api/auth/token
    // 2. Połącz z WebSocket (query: { token })
    // 3. Nasłuchuj 'order.updated' events
    // 4. Aktualizuj cache/state
  }, []);
  
  return { connected, notifications };
};
```

### **API Client**
```typescript
// lib/api.ts
export const api = {
  // Auth
  getToken: () => POST('/api/auth/token', { tenantId: 't-123', userId: 'user-456' }),
  
  // Orders
  createOrder: (data) => POST('/api/orders', data),
  listOrders: (params) => GET('/api/orders', { params }),
  updateOrderStatus: (orderId, status) => PUT(`/api/orders/${orderId}/status`, { status }),
  
  // Upload
  getPresignedUrl: (data) => POST('/api/uploads/presign', data),
  uploadFile: (url, file) => PUT(url, file),
};
```

## **UI/UX wymagania**

### **Design System**
- **Kolory**: Primary (blue), Success (green), Warning (yellow), Error (red)
- **Typography**: Inter font, responsive sizes
- **Spacing**: Tailwind spacing scale (4, 8, 16, 24px)
- **Components**: Shadcn/ui lub Headless UI

### **Responsywność**
- **Mobile-first**: działa na telefonie
- **Breakpoints**: sm (640px), md (768px), lg (1024px)
- **Grid**: responsive grid dla listy zamówień

### **Loading States**
- **Skeleton loaders** dla listy zamówień
- **Spinner** dla formularzy
- **Progress bar** dla upload plików
- **Disabled states** podczas API calls

### **Error Handling**
- **Toast notifications** dla błędów API
- **Form validation** z error messages
- **Retry buttons** dla failed requests
- **Fallback UI** dla WebSocket disconnect

## **Testowanie**

### **Scenariusze testowe**
1. **Tworzenie zamówienia** → sprawdź idempotencję (ten sam requestId)
2. **Upload pliku** → sprawdź presigned URL flow
3. **Filtry i paginacja** → sprawdź URL params
4. **WebSocket** → zmień status w curl, sprawdź realtime update
5. **Responsywność** → testuj na różnych ekranach

### **Mock Data**
```typescript
// Dla development
const mockOrders = [
  {
    orderId: "ord_abc123",
    status: "PENDING",
    createdAt: "2025-08-25T09:00:00Z",
    buyerEmail: "alice@example.com",
    total: 99.98,
    attachment: { filename: "invoice.pdf" }
  }
];
```

## **Instalacja i uruchomienie**

```bash
# W katalogu głównym
mkdir apps/web
cd apps/web

# Next.js setup
npx create-next-app@latest . --typescript --tailwind --app

# Dependencies
npm install socket.io-client react-hook-form @hookform/resolvers zod
npm install @radix-ui/react-toast @radix-ui/react-dialog
npm install swr uuid

# Dev server
npm run dev # http://localhost:3001
```

## **Priorytet implementacji**

1. **Podstawowy layout** + routing
2. **API client** + types
3. **Lista zamówień** (SSR)
4. **Formularz tworzenia** + upload
5. **WebSocket integration**
6. **Filtry i paginacja**
7. **Polish UI/UX**

Taki frontend pozwoli Ci w pełni przetestować wszystkie funkcjonalności backendu i zaprezentować działanie CQRS + realtime w praktyce!