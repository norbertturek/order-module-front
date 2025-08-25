# CORS Configuration for Backend

The frontend is running on `http://localhost:3001` and trying to connect to the backend on `http://localhost:3000`. You need to configure CORS in your NestJS backend to allow cross-origin requests.

## Solution

Add CORS configuration to your NestJS backend. In your `main.ts` file:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS
  app.enableCors({
    origin: [
      'http://localhost:3001',  // Frontend development server
      'http://127.0.0.1:3001',  // Alternative localhost
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  await app.listen(3000);
}
bootstrap();
```

## Alternative: Quick Fix for Development

If you want a quick fix for development only, you can allow all origins:

```typescript
app.enableCors({
  origin: true,  // Allow all origins (development only!)
  credentials: true,
});
```

## WebSocket CORS

For WebSocket connections, you may also need to configure CORS in your WebSocket gateway:

```typescript
@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3001', 'http://127.0.0.1:3001'],
    credentials: true,
  },
})
export class YourWebSocketGateway {
  // ... your gateway code
}
```

## After Configuration

1. Restart your backend server
2. Refresh the frontend page
3. The CORS errors should be resolved

The frontend will automatically retry connections once the backend is properly configured.
