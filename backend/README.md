# LinkNest Backend

LinkNest is a premium URL shortener and click-analytics backend system built with Node.js, Express, TypeScript, Prisma ORM, and Neon PostgreSQL.

## Folder Structure

```
backend/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── prisma.ts
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── linkController.ts
│   │   ├── analyticsController.ts
│   │   └── redirectController.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   └── validation.ts
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── linkRoutes.ts
│   │   ├── analyticsRoutes.ts
│   │   └── index.ts
│   ├── services/
│   │   ├── userService.ts
│   │   ├── linkService.ts
│   │   └── clickService.ts
│   ├── utils/
│   │   ├── errors.ts
│   │   └── response.ts
│   ├── app.ts
│   └── server.ts
├── .env
├── package.json
└── tsconfig.json
```

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root of the `backend` folder (already prepared with pre-configured settings):
   ```env
   DATABASE_URL=postgresql://neondb_owner:...
   JWT_SECRET=supersecretkey
   PORT=5000
   ```

3. **Generate Prisma Client**:
   ```bash
   npx prisma generate
   ```

4. **Run Database Migrations**:
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Start Development Server**:
   ```bash
   npm run dev
   ```

6. **Build for Production**:
   ```bash
   npm run build
   ```

## API Endpoint Reference

### Authentication

#### Register User
- **Method**: `POST`
- **Route**: `/api/auth/register`
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "user": {
        "id": "cuid...",
        "email": "user@example.com",
        "createdAt": "2026-06-16T00:00:00.000Z"
      },
      "token": "eyJhbGciOiJIUzI1NiIsInR5c..."
    }
  }
  ```

#### Login User
- **Method**: `POST`
- **Route**: `/api/auth/login`
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "user": {
        "id": "cuid...",
        "email": "user@example.com",
        "createdAt": "2026-06-16T00:00:00.000Z"
      },
      "token": "eyJhbGciOiJIUzI1NiIsInR5c..."
    }
  }
  ```

---

### Link Management (Protected - Requires JWT)

#### Create Short Link
- **Method**: `POST`
- **Route**: `/api/links`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`
- **Body**:
  ```json
  {
    "originalUrl": "https://google.com",
    "customAlias": "mygoogle" // Optional
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Short link created successfully",
    "data": {
      "id": "cuid...",
      "originalUrl": "https://google.com",
      "shortCode": "mygoogle",
      "userId": "cuid...",
      "createdAt": "2026-06-16T00:00:00.000Z"
    }
  }
  ```

#### List User Links
- **Method**: `GET`
- **Route**: `/api/links`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`
- **Query Params**:
  - `sortBy` (optional): `createdAt` (default) or `clicks`
  - `order` (optional): `desc` (default) or `asc`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "User links retrieved successfully",
    "data": [
      {
        "id": "cuid...",
        "originalUrl": "https://google.com",
        "shortCode": "mygoogle",
        "createdAt": "2026-06-16T00:00:00.000Z",
        "clickCount": 15
      }
    ]
  }
  ```

---

### Analytics (Protected - Requires JWT)

#### Get Link Analytics
- **Method**: `GET`
- **Route**: `/api/analytics/:linkId`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Link analytics retrieved successfully",
    "data": {
      "totalClicks": 15,
      "clicksPerDay": [
        { "date": "2026-06-10", "count": 0 },
        { "date": "2026-06-11", "count": 1 },
        { "date": "2026-06-12", "count": 2 },
        { "date": "2026-06-13", "count": 0 },
        { "date": "2026-06-14", "count": 4 },
        { "date": "2026-06-15", "count": 5 },
        { "date": "2026-06-16", "count": 3 }
      ]
    }
  }
  ```

---

### Redirect Route

#### Forward Short Link
- **Method**: `GET`
- **Route**: `/:shortCode`
- **Action**: Directs browser to `originalUrl` using a `302 Found` status, while logging traffic source info (User-Agent, Referrer) in the background.
