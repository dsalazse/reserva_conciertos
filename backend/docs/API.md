# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently, the API does not require authentication. This will be implemented in future versions.

## Response Format
All API responses follow this format:
```json
{
  "success": boolean,
  "data": any,
  "message": string,
  "error": string
}
```

## Endpoints

### Empresas

#### GET /empresas
Get all empresas with pagination.

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 10, max: 100)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nombre": "Empresa Test"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

#### GET /empresas/:id
Get empresa by ID.

**Path Parameters:**
- `id` (number): Empresa ID

#### POST /empresas
Create a new empresa.

**Request Body:**
```json
{
  "nombre": "Nueva Empresa"
}
```

#### PUT /empresas/:id
Update an existing empresa.

**Path Parameters:**
- `id` (number): Empresa ID

**Request Body:**
```json
{
  "nombre": "Empresa Actualizada"
}
```

#### DELETE /empresas/:id
Delete an empresa.

**Path Parameters:**
- `id` (number): Empresa ID

### Stage Editor

#### POST /stage-editor/events/:eventoId/upload-stage
Upload stage image for an event.

**Path Parameters:**
- `eventoId` (number): Event ID

**Request:** multipart/form-data with file field named `stageImage`

#### POST /stage-editor/events/:eventoId/seats/batch
Add multiple seats to an event.

**Path Parameters:**
- `eventoId` (number): Event ID

**Request Body:**
```json
{
  "seats": [
    {
      "type": "silla",
      "x": 100,
      "y": 200,
      "localidadId": 1,
      "precio": 50.00
    }
  ]
}
```

#### POST /stage-editor/events/:eventoId/localidad-with-seats
Create a localidad with associated seats.

**Path Parameters:**
- `eventoId` (number): Event ID

**Request Body:**
```json
{
  "localidad": {
    "nombre": "VIP",
    "precio": 100.00
  },
  "seats": [
    {
      "type": "silla",
      "x": 100,
      "y": 200
    }
  ]
}
```

#### GET /stage-editor/events/:eventoId/svg
Generate SVG with seats for an event.

**Path Parameters:**
- `eventoId` (number): Event ID

#### PUT /stage-editor/seats/positions
Update seat positions.

**Request Body:**
```json
{
  "seatUpdates": [
    {
      "id": 1,
      "x": 150,
      "y": 250
    }
  ]
}
```

#### DELETE /stage-editor/seats
Delete multiple seats.

**Request Body:**
```json
{
  "seatIds": [1, 2, 3]
}
```

### Reservations

#### POST /reservations
Create a new reservation.

**Request Body:**
```json
{
  "eventoId": 1,
  "ubicacionIds": [1, 2, 3],
  "clienteNombre": "Juan Pérez",
  "clienteEmail": "juan@example.com",
  "clienteTelefono": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "reservationId": "uuid-string",
    "ubicacionesReservadas": [1, 2, 3],
    "totalAmount": 150.00,
    "expiresAt": "2024-01-01T12:15:00.000Z"
  }
}
```

#### POST /reservations/confirm-payment
Confirm payment for a reservation.

**Request Body:**
```json
{
  "reservationId": "uuid-string",
  "paymentMethod": "credit_card",
  "paymentId": "payment-uuid",
  "amount": 150.00
}
```

#### DELETE /reservations/:reservationId
Cancel a reservation.

**Path Parameters:**
- `reservationId` (string): Reservation ID

#### GET /reservations/:reservationId/status
Get reservation status.

**Path Parameters:**
- `reservationId` (string): Reservation ID

#### GET /events/:eventoId/available-seats
Get available seats for an event.

**Path Parameters:**
- `eventoId` (number): Event ID

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "localidad_id": 1,
      "evento_id": 1,
      "coordenada_x": 100,
      "coordenada_y": 200,
      "tipo_id": 2,
      "estado_id": 1,
      "localidadNombre": "VIP",
      "precio": 50.00
    }
  ]
}
```

## Error Codes

- `400` - Bad Request: Invalid input data
- `404` - Not Found: Resource not found
- `429` - Too Many Requests: Rate limit exceeded
- `500` - Internal Server Error: Server error

## Rate Limiting

- **Window:** 15 minutes
- **Max Requests:** 100 per IP
- **Headers:** `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

## File Upload Limits

- **Max File Size:** 10MB
- **Allowed Formats:** SVG, PNG, JPEG
- **Upload Directory:** `/uploads`

## Concurrency

The reservation system supports high concurrency through:
- Redis-based distributed locking
- Queue-based processing with Bull
- Optimistic locking for seat reservations
- Automatic cleanup of expired reservations

## Health Check

#### GET /health
Check system health.

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "environment": "development",
  "services": {
    "database": "connected",
    "redis": "connected"
  }
}
```
