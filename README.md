# MERN E-Commerce Platform

A complete, production-grade e-commerce platform built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). Features end-to-end automation for deployment, secure payment processing, and a modern responsive design.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Docker Deployment](#docker-deployment)
- [Security Features](#security-features)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## Features

### Frontend
- **React 18** with modern hooks and Context API for state management
- **Responsive design** with Tailwind CSS (mobile-first approach)
- **Product catalog** with search, filter, and pagination
- **Shopping cart** with persistent localStorage storage
- **User authentication** with JWT tokens
- **User profile** and order management dashboard
- **Admin panel** for product, order, and user management
- **SEO optimized** with proper meta tags

### Backend
- **Node.js + Express.js** RESTful API
- **MongoDB** with Mongoose ODM
- **JWT authentication** with bcrypt password hashing
- **Product management** with categories, variants, and inventory tracking
- **Order processing** with status tracking and history
- **Payment integration** with Stripe (credit cards, webhooks)
- **Role-based access control** (Admin, Manager, User)
- **Rate limiting** and security middleware
- **Comprehensive error handling** and validation

### DevOps & Production
- **Docker** multi-stage builds for production optimization
- **Docker Compose** for local development and orchestration
- **GitHub Actions** CI/CD pipeline with automated testing
- **Health check** endpoints for monitoring
- **Environment configuration** with validation

---

## Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | React 18, Tailwind CSS, React Router v6, Axios, React Hook Form, Framer Motion |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Stripe |
| **DevOps** | Docker, Docker Compose, GitHub Actions, Nginx |
| **Testing** | Jest, React Testing Library |

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** v18.0.0 or higher
- **npm** v8.0.0 or higher
- **MongoDB** v6.0 or higher (or use Docker)
- **Docker** & **Docker Compose** (optional, for containerized deployment)
- **Git**

---

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ecommerce-platform
```

### 2. Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your configuration
# Required: MongoDB connection, JWT secret, Stripe keys
```

### 3. Install Dependencies

```bash
# Install all dependencies (backend + frontend)
npm run install-all

# Or install separately
cd backend && npm install
cd ../frontend && npm install
```

### 4. Start MongoDB (if using Docker)

```bash
docker run -d -p 27017:27017 --name mongodb mongo:7
```

### 5. Seed the Database

```bash
npm run seed
```

### 6. Start Development Servers

```bash
# Start both frontend and backend concurrently
npm run dev

# Or start separately
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm start
```

### 7. Access the Application

| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:5000 |
| **Health Check** | http://localhost:5000/health |

### 8. Default Login Credentials

```
Admin User:
Email: admin@ecommerce.com
Password: Admin123!

Demo User:
Email: john.doe@example.com
Password: User123!
```

---

## Project Structure

```
ecommerce-platform/
├── backend/                    # Node.js Express backend
│   ├── middleware/            # Custom middleware (auth, validation)
│   ├── models/                # Mongoose models (User, Product, Order)
│   ├── routes/                # API routes (auth, products, orders, admin)
│   ├── scripts/               # Utility scripts (seed, migrate)
│   ├── uploads/               # File uploads directory
│   ├── server.js              # Entry point
│   └── package.json
├── frontend/                   # React frontend
│   ├── public/                # Static files
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── common/        # Shared components (LoadingSpinner, etc.)
│   │   │   └── layout/        # Layout components (Navbar, Footer)
│   │   ├── context/           # React Context providers
│   │   ├── pages/             # Page components
│   │   │   ├── admin/         # Admin dashboard pages
│   │   │   ├── public/        # Public pages (Home, Products, Cart)
│   │   │   ├── user/          # User account pages
│   │   │   └── error/         # Error pages (404, Unauthorized)
│   │   ├── services/          # API services
│   │   ├── utils/             # Utility functions
│   │   ├── App.js             # Main app component with routing
│   │   └── index.js           # Entry point
│   └── package.json
├── docker-compose.yml          # Docker orchestration
├── Dockerfile.backend          # Backend container
├── Dockerfile.frontend         # Frontend container
├── .github/workflows/          # CI/CD pipeline
├── .env.example                # Environment template
└── README.md
```

---

## Environment Variables

### Required Variables

Create a `.env` file in the root directory with the following:

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
JWT_EXPIRE=7d

# Server
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# Stripe Payment (Get from https://dashboard.stripe.com/)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

### Optional Variables

```bash
# Email Notifications
EMAIL_FROM=noreply@yourstore.com
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

---

## API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | User registration | Public |
| POST | `/api/auth/login` | User login | Public |
| GET | `/api/auth/me` | Get current user | Private |
| PUT | `/api/auth/profile` | Update profile | Private |
| POST | `/api/auth/change-password` | Change password | Private |
| POST | `/api/auth/forgot-password` | Request password reset | Public |
| POST | `/api/auth/reset-password` | Reset password with token | Public |
| POST | `/api/auth/logout` | Logout user | Private |

### Product Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/products` | Get all products (paginated) | Public |
| GET | `/api/products/featured` | Get featured products | Public |
| GET | `/api/products/search` | Search products | Public |
| GET | `/api/products/categories` | Get all categories | Public |
| GET | `/api/products/:id` | Get single product | Public |
| POST | `/api/products` | Create product | Admin/Manager |
| PUT | `/api/products/:id` | Update product | Admin/Manager |
| DELETE | `/api/products/:id` | Delete product | Admin |
| POST | `/api/products/:id/reviews` | Add product review | Private |

### Order Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/orders` | Get user orders | Private |
| POST | `/api/orders` | Create order | Private |
| GET | `/api/orders/:id` | Get single order | Private |

### Payment Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/payments/create-intent` | Create Stripe payment intent | Private |
| POST | `/api/payments/confirm` | Confirm payment | Private |
| POST | `/api/payments/webhook` | Stripe webhook handler | Public (secured) |
| POST | `/api/payments/refund` | Process refund | Admin |
| GET | `/api/payments/methods` | Get available payment methods | Public |

### Admin Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/admin/dashboard` | Get dashboard statistics | Admin/Manager |
| GET | `/api/admin/users` | Get all users | Admin/Manager |
| PUT | `/api/admin/users/:id` | Update user | Admin |
| GET | `/api/admin/products` | Get all products (admin view) | Admin/Manager |
| GET | `/api/admin/orders` | Get all orders | Admin/Manager |
| PUT | `/api/admin/orders/:id` | Update order status | Admin/Manager |
| GET | `/api/admin/analytics/sales` | Get sales analytics | Admin/Manager |

---

## Docker Deployment

### Development with Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production Deployment

```bash
# Build and start production services
docker-compose -f docker-compose.prod.yml up -d

# Scale backend services (optional)
docker-compose up -d --scale backend=3
```

---

## Security Features

- **JWT authentication** with secure token storage
- **Password hashing** with bcrypt (10+ salt rounds)
- **Rate limiting** to prevent brute-force attacks
- **Input validation** with express-validator
- **SQL injection prevention** with Mongoose parameterized queries
- **XSS protection** with Helmet security headers
- **CORS configuration** for API security
- **Environment variable protection** (no hardcoded secrets)
- **File upload validation** and sanitization

---

## Testing

### Backend Testing

```bash
cd backend
npm test
npm run test:coverage
```

### Frontend Testing

```bash
cd frontend
npm test
npm run test:coverage
```

---

## Troubleshooting

### MongoDB Connection Error

```bash
# Check if MongoDB is running
docker ps | grep mongo

# Restart MongoDB container
docker restart mongodb

# Check connection string in .env
echo $MONGODB_URI
```

### JWT Secret Not Configured

Ensure your `.env` file contains a valid JWT_SECRET:
```bash
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
```

### Stripe Webhook Issues

1. Ensure webhook endpoint is publicly accessible
2. Verify webhook secret matches environment variable
3. Check Stripe dashboard for webhook logs

### Build Failures

```bash
# Clear node modules and reinstall
rm -rf node_modules backend/node_modules frontend/node_modules
npm run install-all
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Create Pull Request

### Development Guidelines

- Follow ESLint configuration
- Write tests for new features
- Update documentation
- Use conventional commits

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Author

**Matrix Agent**

Built with the MERN Stack (MongoDB, Express.js, React.js, Node.js)
