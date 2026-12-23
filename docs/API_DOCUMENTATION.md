# DroneTV API Documentation

Base URL: `/api`

All responses use JSON with a consistent envelope:

```json
{ "success": true, "data": ... }
```

Errors return:

```json
{ "success": false, "error": "Human-readable message", "fieldErrors": { ... } }
```

Protected admin endpoints require an `Authorization: Bearer <firebase-id-token>` header belonging to a verified user with `role = 'admin'` in PostgreSQL.

---

## 1. Health Check

### `GET /api/health`
Returns server liveness.

**Response `200 OK`**
```json
{ "success": true, "status": "ok" }
```

---

## 2. Chatbot Engine

### `POST /api/chat/message`
Public endpoint (rate limited). Evaluates the message against the curated DroneTV rule engine and logs the exchange to `chat_sessions` and `chat_messages`.

**Request Body**
```json
{
  "sessionKey": "dtv_lx19ab_93jd82k1",
  "message": "What services does DroneTV provide?"
}
```

**Response `200 OK`**
```json
{
  "success": true,
  "data": {
    "intent": "services",
    "reply": "DroneTV serves as an ecosystem platform for Drones, GIS, AI, and Robotics in India...",
    "suggestEnquiry": false,
    "quickReplies": [
      {
        "id": "service_interest",
        "label": "I am interested in a service.",
        "prompt": "I am interested in a service."
      }
    ]
  }
}
```

---

## 3. Enquiries

### `POST /api/enquiries`
Public endpoint (rate limited). Creates a new enquiry in PostgreSQL and generates a unique `referenceCode` (`DTV-YYYY-XXXXXX`). Blocks identical email + interest + message submissions within 2 minutes (`409 Conflict`).

**Request Body**
```json
{
  "fullName": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "+91 9876543210",
  "userType": "Student",
  "interest": "GIS & Aerial Mapping Workshops",
  "subject": "Upcoming batch enquiry",
  "message": "I would like to know when the next GIS workshop is scheduled.",
  "source": "Contact Form"
}
```

**Response `201 Created`**
```json
{
  "success": true,
  "message": "Your enquiry has been received.",
  "data": {
    "id": 12,
    "referenceCode": "DTV-2026-A4F19C",
    "fullName": "Aarav Sharma",
    "email": "aarav@example.com",
    "phone": "+91 9876543210",
    "userType": "Student",
    "interest": "GIS & Aerial Mapping Workshops",
    "subject": "Upcoming batch enquiry",
    "message": "I would like to know when the next GIS workshop is scheduled.",
    "source": "Contact Form",
    "status": "New",
    "notes": null,
    "createdAt": "2026-12-23T08:45:00.000Z",
    "updatedAt": "2026-12-23T08:45:00.000Z"
  }
}
```

**Error Responses**: `400 Bad Request` (validation failure), `409 Conflict` (recent duplicate), `429 Too Many Requests`, `500 Internal Server Error`.

### `GET /api/enquiries` *(Admin only)*
Lists enquiries with search, filters, sorting, and pagination.

**Query Parameters**
- `search` — Matches name, email, phone, interest, reference code, or message.
- `userType` — `All` | `Student` | `Customer` | `Other`
- `status` — `All` | `New` | `Contacted` | `In Progress` | `Closed`
- `source` — `All` | `Website` | `Chatbot` | `Contact Form`
- `sortBy` — `createdAt` | `updatedAt` | `fullName` | `status`
- `sortOrder` — `asc` | `desc`
- `page` — Page number (default `1`)
- `limit` — Rows per page (default `10`, max `100`)

**Response `200 OK`**
```json
{
  "success": true,
  "data": [ /* EnquiryItem[] */ ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 12,
    "totalPages": 2
  }
}
```

### `GET /api/enquiries/:id` *(Admin only)*
Fetches one enquiry by integer ID. Returns `400` for non-numeric IDs and `404` when not found.

### `PUT /api/enquiries/:id` and `PATCH /api/enquiries/:id` *(Admin only)*
Updates one or more enquiry fields (`fullName`, `email`, `phone`, `userType`, `interest`, `subject`, `message`, `source`, `status`, `notes`).

**Request Body Example**
```json
{
  "status": "Contacted",
  "notes": "Shared partner institute overview via email."
}
```

### `DELETE /api/enquiries/:id` *(Admin only)*
Permanently deletes the specified enquiry from PostgreSQL.

**Response `200 OK`**
```json
{
  "success": true,
  "message": "Enquiry deleted successfully.",
  "data": { "id": 12, "referenceCode": "DTV-2026-A4F19C" }
}
```

---

## 4. Authentication

### `GET /api/auth/me` *(Authenticated)*
Verifies the Bearer Firebase ID token and returns the synced PostgreSQL user record (`role`, `isAdmin`).

### `POST /api/auth/login` *(Authenticated)*
Confirms administrator role for the signed-in Google account; returns `403` for non-admin accounts.

### `POST /api/auth/logout`
Stateless acknowledgment paired with client-side Firebase `signOut()`.

---

## 5. Dashboard Metrics *(Admin only)*

### `GET /api/dashboard/stats`
Returns aggregated counts straight from PostgreSQL.

**Response `200 OK`**
```json
{
  "success": true,
  "data": {
    "total": 12,
    "newCount": 5,
    "contactedCount": 3,
    "inProgressCount": 2,
    "closedCount": 2,
    "byUserType": { "Student": 6, "Customer": 5, "Other": 1 },
    "bySource": { "Website": 4, "Chatbot": 5, "Contact Form": 3 }
  }
}
```

### `GET /api/dashboard/recent-enquiries?limit=6`
Returns the most recently created enquiries (max `20`).
