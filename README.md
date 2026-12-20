# Morrow Goods

A full-stack MERN e-commerce application featuring a customer storefront and role-based admin dashboard.

## Live Demo

- Website: https://morrow-goods-psi.vercel.app
- Backend API: https://morrow-goods-api.onrender.com

## Demo Accounts

### Customer
- Email: customer@example.com
- Password: Customer@123

### Admin
- Email: admin@example.com
- Password: Admin@123456

These accounts are for demonstration purposes only.

## Technology Stack

- React.js
- Redux Toolkit
- React Router
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication
- bcrypt
- Multer

## Features

### Customer
- Registration and login
- Product search, filtering and sorting
- Server-side pagination
- Persistent shopping cart
- Checkout with mock payment
- Order history

### Admin
- Create, edit and delete products
- Product image uploads
- Inventory and stock management
- Order status management
- Sales dashboard
- Low-stock alerts

## Local Installation

### Backend

```bash
cd server
npm ci
npm run dev
```

Create a server `.env` file with your own values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend

```bash
cd client
npm ci
npm run dev
```

Create a client `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

## API Structure

| Endpoint | Purpose |
|---|---|
| /api/auth | Registration and authentication |
| /api/products | Product catalogue and management |
| /api/images | Product image upload and retrieval |
| /api/orders | Checkout and customer orders |
| /api/admin | Administration and dashboard |

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## Notes

All payments are simulated. Prices are displayed in INR, and the 13% tax is used for demonstration purposes only.

Sample product images are sourced from DummyJSON.