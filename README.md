# PET - Premium Pet Shop & Pet Care Management Backend

A full-featured backend platform combining an online pet shop with pet care services (veterinary appointments, grooming, boarding) and an animal adoption system.

**Live API:** [https://PawCare-Pet-Shop-Backend.vercel.app/api/v1](https://PawCare-Pet-Shop-Backend.vercel.app/api/v1)

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** MongoDB + Mongoose ODM
- **Auth:** JWT (access + refresh tokens), bcryptjs
- **Validation:** Zod
- **File Uploads:** Multer + Cloudinary
- **Email:** Nodemailer (SMTP/Gmail)
- **Security:** Helmet, CORS, express-rate-limit, express-mongo-sanitize

## Features

- **E-Commerce** - Products, categories, cart with save-for-later, coupon support, orders with status tracking
- **Pet Adoption** - Browse pets, submit adoption applications, admin review workflow
- **Veterinary Appointments** - Browse doctors, book appointments with time slots, status workflow
- **Grooming Services** - Book grooming (bathing, hair-cutting, nail-trimming, full-grooming)
- **Pet Boarding** - Reserve boarding (standard/deluxe/suite rooms)
- **Authentication & Authorization** - JWT with access/refresh tokens, role-based access (user/staff/admin), email verification, password reset
- **Notifications** - Per-user notification system for all service events
- **Product Reviews** - User reviews with admin approval

## Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB instance (local or Atlas)
- Cloudinary account (for image uploads)
- Gmail SMTP credentials (for emails)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd backend

# Install dependencies
npm install

# Set up environment variables
# Copy the .env file and fill in your values

# Seed the database (creates admin, staff, test user, and sample data)
npm run seed

# Start development server (hot reload)
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Default Seed Accounts

| Role  | Email            | Password   |
|-------|------------------|------------|
| Admin | admin@gmail.com  | Admin@1234 |
| Staff | staff@pet.com    | Staff@123  |
| User  | john@example.com | User@123   |

## API Endpoints

Base URL: `/api/v1`

### Auth (`/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `POST /logout` - Logout
- `GET /verify-email/:token` - Verify email
- `POST /forgot-password` - Request password reset
- `PUT /reset-password/:token` - Reset password
- `GET /me` - Get current user
- `PUT /profile` - Update profile

### Products (`/products`)
- `GET /` - List all products
- `GET /:id` - Get product by ID
- `POST /` - Create product (admin)
- `PUT /:id` - Update product (admin)
- `DELETE /:id` - Delete product (admin)

### Cart (`/cart`)
- `GET /` - Get user cart
- `POST /` - Add item to cart
- `PUT /:productId` - Update cart item
- `DELETE /:productId` - Remove cart item

### Orders (`/orders`)
- `POST /` - Create order
- `GET /` - Get user orders
- `GET /all` - Get all orders (admin/staff)
- `PUT /:id/status` - Update order status (admin/staff)

### Pets (`/pets`)
- `GET /` - List all pets
- `GET /:id` - Get pet details
- `POST /:id/adopt` - Submit adoption request

### Appointments (`/appointments`)
- `POST /` - Book appointment
- `GET /` - Get user appointments
- `PUT /:id/status` - Update status (admin/staff)

### Grooming (`/grooming`)
- `POST /` - Book grooming service
- `GET /` - Get user bookings

### Boarding (`/boarding`)
- `POST /` - Reserve boarding
- `GET /` - Get user reservations

### Notifications (`/notifications`)
- `GET /` - Get user notifications
- `PUT /read-all` - Mark all as read

## Project Structure

```
src/
  index.ts          - Entry point
  config/           - DB, Cloudinary, Nodemailer config
  models/           - Mongoose schemas (13 models)
  routes/           - Express routers
  controllers/      - Route handlers
  middleware/       - Auth, error, upload, validation
  utils/            - Email service
  types/            - TypeScript interfaces
  seed.ts           - Database seeder
```

## License

MIT
