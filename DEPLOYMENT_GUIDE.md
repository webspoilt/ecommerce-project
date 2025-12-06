# Complete E-commerce Platform Deployment Guide

## Table of Contents
1. [Project Overview](#project-overview)
2. [Prerequisites](#prerequisites)
3. [Environment Setup](#environment-setup)
4. [Local Development Setup](#local-development-setup)
5. [Docker Deployment](#docker-deployment)
6. [Production Deployment](#production-deployment)
7. [CI/CD Setup](#cicd-setup)
8. [Configuration Details](#configuration-details)
9. [API Documentation](#api-documentation)
10. [Troubleshooting](#troubleshooting)

---

## Project Overview

This is a complete, production-ready e-commerce platform built with modern technologies:

### Tech Stack
- **Frontend**: React.js 18, React Router 6, Context API
- **Backend**: Node.js, Express.js, MongoDB with Mongoose
- **Authentication**: JWT tokens, bcrypt password hashing
- **Payments**: Stripe integration with webhooks
- **Storage**: Cloudinary for image uploads
- **Styling**: Tailwind CSS with responsive design
- **Containerization**: Docker with multi-stage builds
- **Proxy**: Nginx for production serving
- **CI/CD**: GitHub Actions workflow
- **Database**: MongoDB with proper indexing and relationships

### Key Features
- User authentication and authorization
- Product catalog with search, filter, pagination
- Shopping cart with persistent storage
- Order management and tracking
- Stripe payment processing
- Admin panel for product/user/order management
- User reviews and ratings
- Responsive design for all devices
- Image upload and management
- Email notifications
- API rate limiting and security
- Production-ready deployment

---

## Prerequisites

### Required Software
```bash
# Node.js (v18 or higher)
node --version  # Should be 18.x.x

# npm (comes with Node.js)
npm --version

# Docker and Docker Compose
docker --version
docker-compose --version

# Git
git --version

# MongoDB (for local development)
mongod --version
```

### Required Accounts
1. **MongoDB Atlas** (recommended) or local MongoDB installation
2. **Stripe Account** for payment processing
3. **Cloudinary Account** for image storage
4. **Email Service** (Gmail, SendGrid, etc.) for notifications
5. **GitHub Repository** for CI/CD

---

## Environment Setup

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd ecommerce-platform
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3. Environment Variables Setup

Create environment files from the examples:

#### Backend Environment (.env)
```bash
cd backend
cp .env.example .env
```

**Configure these variables in backend/.env:**
```env
# Server Configuration
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-refresh-token-secret-min-32-chars
JWT_REFRESH_EXPIRE=30d

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@yourstore.com

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

#### Frontend Environment (.env)
```bash
cd frontend
cp .env.example .env
```

**Configure these variables in frontend/.env:**
```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000
REACT_APP_API_BASE=/api

# Stripe Configuration
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# App Configuration
REACT_APP_NAME=E-Commerce Platform
REACT_APP_DESCRIPTION=Modern E-commerce Platform
REACT_APP_URL=http://localhost:3000
```

#### Root Environment (.env)
```bash
cp .env.example .env
```

**Configure these variables in the root .env:**
```env
# Docker Configuration
COMPOSE_PROJECT_NAME=ecommerce

# Development/Production Mode
NODE_ENV=production

# MongoDB for Docker
MONGODB_URI=mongodb://mongodb:27017/ecommerce

# Backend Configuration
BACKEND_PORT=5000
FRONTEND_PORT=3000
```

---

## Local Development Setup

### 1. Start MongoDB
```bash
# If using MongoDB locally
mongod --dbpath /path/to/your/data

# If using MongoDB Atlas, ensure connection is active
```

### 2. Start Backend Development Server
```bash
cd backend
npm run dev
```
Backend will be available at: http://localhost:5000

### 3. Start Frontend Development Server
```bash
cd frontend
npm start
```
Frontend will be available at: http://localhost:3000

### 4. Seed Database (Optional)
```bash
cd backend
npm run seed
```
This creates:
- Admin user: admin@ecommerce.com / Admin123!
- Sample products across categories
- Demo orders

### 5. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health
- **Admin Panel**: http://localhost:3000/admin

---

## Docker Deployment

### 1. Build and Start Services
```bash
# Build and start all services
docker-compose up --build

# Run in detached mode
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### 2. Docker Services
After deployment, the following services will be running:

| Service | Port | Description |
|---------|------|-------------|
| Frontend | 3000 | React application |
| Backend | 5000 | Express API |
| MongoDB | 27017 | Database |
| Nginx | 80 | Reverse proxy |

### 3. Access Points
- **Main Application**: http://localhost
- **API Direct**: http://localhost:5000
- **API via Nginx**: http://localhost/api

### 4. Docker Commands
```bash
# View running containers
docker-compose ps

# View logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs mongodb

# Restart specific service
docker-compose restart backend

# Scale services
docker-compose up --scale backend=2

# Clean up
docker-compose down -v
docker system prune -a
```

---

## Production Deployment

### Option 1: DigitalOcean App Platform

1. **Prepare Repository**
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Create App on DigitalOcean**
   - Connect your GitHub repository
   - Set build command: `npm run build`
   - Set run command: `npm start`
   - Configure environment variables
   - Set app type: Web Service

3. **Environment Variables on Platform**
   - Add all required environment variables
   - Set `NODE_ENV=production`
   - Configure MongoDB Atlas connection
   - Add Stripe, Cloudinary, and email credentials

### Option 2: Render

1. **Create Web Service**
   - Connect repository
   - Build command: `npm run build`
   - Start command: `npm start`
   - Environment: Node

2. **Create MongoDB Service**
   - Create a separate MongoDB service
   - Get connection string
   - Add to web service environment variables

### Option 3: AWS Elastic Beanstalk

1. **Install EB CLI**
```bash
pip install awsebcli
```

2. **Initialize and Deploy**
```bash
eb init
eb create production
eb deploy
```

### Option 4: Railway

1. **Connect Repository**
   - Import project from GitHub
   - Set root directory
   - Configure build and start commands

2. **Add Database**
   - Create MongoDB service
   - Connect to web service

### Option 5: Vercel (Frontend) + Railway (Backend)

1. **Deploy Frontend to Vercel**
```bash
npm i -g vercel
cd frontend
vercel
```

2. **Deploy Backend to Railway**
   - Connect repository
   - Set root directory to backend
   - Configure environment variables

---

## CI/CD Setup

### GitHub Actions Configuration

The project includes a complete CI/CD pipeline in `.github/workflows/ci-cd.yml`:

1. **Features**
   - Automated testing for backend and frontend
   - Code linting and security checks
   - Docker image building and testing
   - Multi-platform deployment
   - Health checks and notifications

2. **Required GitHub Secrets**
Add these secrets in your GitHub repository settings:

```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce

# JWT Secrets
JWT_SECRET=your-production-jwt-secret
JWT_REFRESH_SECRET=your-production-refresh-secret

# Stripe
STRIPE_SECRET_KEY=sk_live_your_live_stripe_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_live_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your_email@domain.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@yourstore.com

# Deployment
RENDER_API_KEY=your_render_api_key
DEPLOYMENT_URL=https://your-app.ondigitalocean.app

# Testing
TEST_STRIPE_KEY=sk_test_your_test_stripe_key
```

3. **Workflow Triggers**
   - Push to main branch
   - Pull requests
   - Manual workflow dispatch

4. **Deployment Flow**
   - Code is pushed to main
   - GitHub Actions runs tests
   - Docker images are built
   - Images are pushed to registry
   - Application is deployed
   - Health checks are performed

---

## Configuration Details

### Backend Configuration

#### Server (server.js)
```javascript
// Key configurations in server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
```

#### Database Models

**User Model Features:**
- Password hashing with bcrypt
- JWT token generation
- Role-based access (admin, customer)
- Email verification
- Password reset functionality

**Product Model Features:**
- Multi-category support
- Product variants
- Image management
- Review and rating system
- Inventory tracking
- SEO-friendly slugs

**Order Model Features:**
- Order status tracking
- Payment integration
- Shipping management
- Total calculation
- Order history

### Frontend Configuration

#### Context API Setup
```javascript
// AuthContext for user management
const AuthContext = createContext();

// CartContext for shopping cart
const CartContext = createContext();

// ProductContext for product catalog
const ProductContext = createContext();
```

#### Routing Configuration
```javascript
// Main routes in App.js
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/products" element={<Products />} />
    <Route path="/cart" element={<Cart />} />
    <Route path="/checkout" element={<Checkout />} />
    <Route path="/profile" element={<Profile />} />
    <Route path="/admin" element={<Admin />} />
  </Routes>
</BrowserRouter>
```

### Docker Configuration

#### Multi-stage Backend Build (Dockerfile.backend)
```dockerfile
# Builder stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Production stage
FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

#### Frontend Build (Dockerfile.frontend)
```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Nginx stage
FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
```

#### Docker Compose Configuration
```yaml
version: '3.8'
services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "3000:80"
    environment:
      - REACT_APP_API_URL=/api
    depends_on:
      - backend

  backend:
    build:
      context: ./backend
      dockerfile: ../Dockerfile.backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongodb:27017/ecommerce
    depends_on:
      - mongodb

  mongodb:
    image: mongo:5
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    environment:
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=password

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - frontend
      - backend

volumes:
  mongodb_data:
```

---

## API Documentation

### Authentication Endpoints

```
POST /api/auth/register
Body: { name, email, password }
Response: { user, token }

POST /api/auth/login
Body: { email, password }
Response: { user, token, refreshToken }

POST /api/auth/refresh-token
Body: { refreshToken }
Response: { token }

POST /api/auth/forgot-password
Body: { email }
Response: { message }

POST /api/auth/reset-password
Body: { token, password }
Response: { message }
```

### Product Endpoints

```
GET /api/products
Query: ?search=&category=&minPrice=&maxPrice=&page=&limit=
Response: { products, pagination }

GET /api/products/:id
Response: { product }

POST /api/products (Admin)
Body: Product data with images
Response: { product }

PUT /api/products/:id (Admin)
Body: Updated product data
Response: { product }

DELETE /api/products/:id (Admin)
Response: { message }

POST /api/products/:id/reviews
Body: { rating, comment }
Response: { product }
```

### Cart Endpoints

```
GET /api/cart
Response: { items, total }

POST /api/cart
Body: { productId, quantity }
Response: { cart }

PUT /api/cart/:itemId
Body: { quantity }
Response: { cart }

DELETE /api/cart/:itemId
Response: { cart }

DELETE /api/cart
Response: { message }
```

### Order Endpoints

```
POST /api/orders
Body: { items, shippingAddress, paymentMethod }
Response: { order }

GET /api/orders
Response: { orders, pagination }

GET /api/orders/:id
Response: { order }

PUT /api/orders/:id/status (Admin)
Body: { status }
Response: { order }
```

### Payment Endpoints

```
POST /api/payments/create-payment-intent
Body: { amount, currency, orderId }
Response: { clientSecret }

POST /api/payments/webhook
Headers: { 'stripe-signature': '...' }
Response: { received: true }
```

### Admin Endpoints

```
GET /api/admin/dashboard
Response: { stats }

GET /api/admin/users
Query: ?page=&limit=&search=
Response: { users, pagination }

GET /api/admin/orders
Query: ?page=&limit=&status=&search=
Response: { orders, pagination }

PUT /api/admin/users/:id
Body: { role, isActive }
Response: { user }

PUT /api/admin/orders/:id
Body: { status, trackingNumber }
Response: { order }
```

---

## Troubleshooting

### Common Issues and Solutions

#### 1. MongoDB Connection Issues
```bash
# Check MongoDB status
docker-compose logs mongodb

# Test connection
mongo "mongodb+srv://cluster.mongodb.net/ecommerce" --username <username>
```

**Solutions:**
- Verify connection string format
- Check network access (IP whitelist for Atlas)
- Ensure credentials are correct
- Check firewall settings

#### 2. JWT Token Issues
```bash
# Check token expiration
node -e "console.log(new Date(Date.now() + 7*24*60*60*1000))"

# Verify JWT secret length (minimum 32 characters)
echo $JWT_SECRET | wc -c
```

**Solutions:**
- Ensure JWT_SECRET is at least 32 characters
- Check token expiration times
- Verify refresh token configuration

#### 3. Stripe Integration Issues
```bash
# Test Stripe keys
curl https://api.stripe.com/v1/account \
  -u sk_test_your_key:
```

**Solutions:**
- Use test keys for development
- Set up webhooks correctly
- Check webhook signature verification
- Ensure HTTPS for production

#### 4. Docker Build Issues
```bash
# Clear Docker cache
docker system prune -a

# Build with no cache
docker-compose build --no-cache

# Check Docker logs
docker-compose logs --tail=50
```

**Solutions:**
- Clear Docker cache
- Check Dockerfile syntax
- Verify file permissions
- Ensure sufficient disk space

#### 5. Frontend Build Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules
rm -rf node_modules package-lock.json
npm install

# Check Node version
node --version
```

**Solutions:**
- Clear npm cache
- Check Node.js version compatibility
- Verify environment variables
- Check for dependency conflicts

#### 6. CORS Issues
```javascript
// Check CORS configuration in backend
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

**Solutions:**
- Verify CLIENT_URL environment variable
- Check CORS middleware configuration
- Ensure preflight requests are handled
- Add credentials: true for cookie-based auth

#### 7. Email Configuration Issues
```bash
# Test email configuration
node -e "
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransporter({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});
transporter.verify().then(console.log).catch(console.error);
"
```

**Solutions:**
- Use app passwords for Gmail
- Check SMTP settings
- Verify email credentials
- Test connection with simple script

#### 8. Performance Issues
```bash
# Check database indexes
mongo ecommerce --eval "db.products.getIndexes()"

# Monitor application performance
docker stats

# Check application logs
docker-compose logs -f --tail=100
```

**Solutions:**
- Add database indexes for queries
- Implement caching strategies
- Optimize image sizes
- Use CDN for static assets
- Monitor memory usage

### Debug Commands

```bash
# Check all running containers
docker-compose ps

# View application logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb

# Check environment variables
docker-compose exec backend env | grep -E "(MONGODB|JWT|STRIPE)"

# Test API endpoints
curl -X GET http://localhost:5000/api/health
curl -X GET http://localhost:3000

# Database operations
docker-compose exec mongodb mongo ecommerce --eval "db.users.findOne()"
docker-compose exec mongodb mongo ecommerce --eval "db.products.count()"

# Check disk usage
docker system df
df -h

# Monitor resources
htop
docker stats
```

### Health Checks

The application includes several health check endpoints:

```bash
# Backend health check
curl http://localhost:5000/api/health

# Database health check
curl http://localhost:5000/api/health/db

# Stripe health check
curl http://localhost:5000/api/health/stripe
```

### Log Locations

```bash
# Application logs
/var/log/ecommerce/app.log

# Nginx logs
/var/log/nginx/access.log
/var/log/nginx/error.log

# MongoDB logs
/var/log/mongodb/mongod.log

# Docker logs
docker-compose logs frontend
docker-compose logs backend
docker-compose logs mongodb
```

---

## Security Considerations

### 1. Environment Variables
- Never commit .env files to version control
- Use strong, unique secrets for JWT and API keys
- Rotate secrets regularly
- Use platform-specific secret management

### 2. Database Security
- Use connection string with authentication
- Enable IP whitelist for MongoDB Atlas
- Use SSL/TLS for database connections
- Regular backups

### 3. API Security
- Implement rate limiting
- Use helmet.js for security headers
- Validate all input data
- Use parameterized queries
- Implement CORS properly

### 4. Payment Security
- Never store credit card information
- Use Stripe's secure tokenization
- Implement proper webhook verification
- Use HTTPS in production

### 5. Authentication
- Use bcrypt for password hashing
- Implement proper JWT handling
- Use refresh tokens for session management
- Implement account lockout after failed attempts

---

## Monitoring and Maintenance

### 1. Application Monitoring
- Set up application performance monitoring
- Monitor error rates and response times
- Track user activity and conversion rates
- Monitor database performance

### 2. Database Maintenance
- Regular backups
- Index optimization
- Query performance monitoring
- Storage usage tracking

### 3. Security Updates
- Regular dependency updates
- Security patch management
- SSL certificate renewal
- Access control review

### 4. Performance Optimization
- Image optimization
- CDN implementation
- Caching strategies
- Database query optimization

---

## Support and Documentation

### Useful Links
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Stripe Documentation](https://stripe.com/docs)
- [React Documentation](https://reactjs.org/docs/)
- [Express.js Documentation](https://expressjs.com/)
- [Docker Documentation](https://docs.docker.com/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

### Getting Help
1. Check the troubleshooting section above
2. Review application logs
3. Consult platform-specific documentation
4. Test in development environment first
5. Use staging environment for production testing

---

## Conclusion

This deployment guide provides comprehensive instructions for setting up, deploying, and maintaining your e-commerce platform. The application is production-ready with enterprise-level features, security best practices, and comprehensive DevOps automation.

For additional support or custom deployment requirements, refer to the specific platform documentation or create detailed issue reports with logs and error messages.

**Last Updated:** November 6, 2025
**Version:** 1.0.0
**Author:** MiniMax Agent
