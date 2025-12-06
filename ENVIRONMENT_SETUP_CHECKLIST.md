# Environment Setup Checklist

## Quick Reference Guide

This checklist ensures all required environment variables and configurations are properly set up for your E-commerce Platform.

---

## ✅ Pre-Setup Checklist

### Required Software
- [ ] Node.js 18+ installed
- [ ] npm installed
- [ ] Git installed
- [ ] Docker & Docker Compose installed
- [ ] MongoDB (local or Atlas) access

### Required Accounts
- [ ] GitHub repository created
- [ ] MongoDB Atlas account (or local MongoDB)
- [ ] Stripe account (test & live keys)
- [ ] Cloudinary account (image storage)
- [ ] Email service (Gmail, SendGrid, etc.)

---

## ✅ Environment Configuration

### Root Environment (.env)
```bash
# Copy from example
cp .env.example .env

# Required variables:
NODE_ENV=production                          # Set to production
COMPOSE_PROJECT_NAME=ecommerce              # Docker project name
MONGODB_URI=mongodb+srv://...               # Your MongoDB connection
BACKEND_PORT=5000                           # Backend port
FRONTEND_PORT=3000                          # Frontend port
```

### Backend Environment (backend/.env)
```bash
cd backend
cp .env.example .env

# Server Configuration
PORT=5000
NODE_ENV=production

# Database (CRITICAL)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce

# JWT Secrets (Generate strong 32+ char keys)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REPIRE=7d
JWT_REFRESH_SECRET=your-refresh-token-secret-min-32-chars
JWT_REFRESH_EXPIRE=30d

# Stripe (Get from Dashboard)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Cloudinary (Get from Console)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@yourstore.com

# CORS
CLIENT_URL=http://localhost:3000
```

### Frontend Environment (frontend/.env)
```bash
cd frontend
cp .env.example .env

# API Configuration
REACT_APP_API_URL=http://localhost:5000
REACT_APP_API_BASE=/api

# Stripe (Use same publishable key as backend)
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# App Configuration
REACT_APP_NAME=E-Commerce Platform
REACT_APP_DESCRIPTION=Modern E-commerce Platform
REACT_APP_URL=http://localhost:3000
```

---

## ✅ Database Setup

### MongoDB Atlas (Recommended)
1. [ ] Create MongoDB Atlas account
2. [ ] Create new cluster
3. [ ] Add database user with read/write permissions
4. [ ] Whitelist your IP address (0.0.0.0/0 for development)
5. [ ] Get connection string
6. [ ] Add connection string to backend/.env

### Local MongoDB
1. [ ] Install MongoDB locally
2. [ ] Start MongoDB service
3. [ ] Test connection: `mongo localhost:27017`
4. [ ] Add to backend/.env: `MONGODB_URI=mongodb://localhost:27017/ecommerce`

---

## ✅ External Service Configuration

### Stripe Setup
1. [ ] Create Stripe account
2. [ ] Get test API keys from dashboard
3. [ ] Set up webhook endpoint: `your-domain.com/api/payments/webhook`
4. [ ] Configure webhook events: `payment_intent.succeeded`, `payment_intent.payment_failed`
5. [ ] Get webhook signing secret
6. [ ] Add all Stripe keys to environment files

### Cloudinary Setup
1. [ ] Create Cloudinary account
2. [ ] Get cloud name, API key, and API secret
3. [ ] Configure upload presets if needed
4. [ ] Add credentials to backend/.env

### Email Service Setup
#### Gmail Setup
1. [ ] Enable 2-factor authentication on Gmail
2. [ ] Generate app password
3. [ ] Use app password in EMAIL_PASSWORD
4. [ ] Use your Gmail address in EMAIL_USER

#### SendGrid Setup
1. [ ] Create SendGrid account
2. [ ] Create API key
3. [ ] Verify sender email
4. [ ] Configure SMTP settings
5. [ ] Add to environment variables

---

## ✅ Development Environment

### Install Dependencies
```bash
# Root dependencies
npm install

# Backend dependencies
cd backend && npm install

# Frontend dependencies
cd frontend && npm install
```

### Database Seeding
```bash
cd backend
npm run seed
```
**Creates:**
- [ ] Admin user: admin@ecommerce.com / Admin123!
- [ ] Sample products across categories
- [ ] Demo orders and users

### Start Development Servers
```bash
# Terminal 1 - Backend
cd backend
npm run dev
# Access: http://localhost:5000

# Terminal 2 - Frontend
cd frontend
npm start
# Access: http://localhost:3000
```

---

## ✅ Docker Environment

### Build and Start
```bash
# Build all services
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f
```

### Access Points
- [ ] Main application: http://localhost
- [ ] Backend API: http://localhost:5000
- [ ] Frontend: http://localhost:3000
- [ ] Admin panel: http://localhost:3000/admin

---

## ✅ Production Deployment

### Environment Variables for Production
```bash
NODE_ENV=production
MONGODB_URI=mongodb+srv://...  # Use production database
STRIPE_SECRET_KEY=sk_live_...  # Use live Stripe keys
JWT_SECRET=<strong-32-char-key>  # Generate new production key
CLIENT_URL=https://your-domain.com  # Use HTTPS
```

### Security Checklist
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Enable HTTPS in production
- [ ] Use live Stripe keys for production
- [ ] Configure proper CORS origins
- [ ] Set up SSL certificates
- [ ] Use production email service
- [ ] Enable database authentication
- [ ] Set up monitoring and logging

---

## ✅ CI/CD Setup

### GitHub Secrets
Add these in your repository settings > Secrets and variables > Actions:

```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-production-jwt-secret
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
EMAIL_HOST=smtp...
EMAIL_USER=...
EMAIL_PASSWORD=...
RENDER_API_KEY=...  # If using Render
DEPLOYMENT_URL=https://...
```

### GitHub Actions
- [ ] Workflow file: `.github/workflows/ci-cd.yml`
- [ ] Triggers: push to main, pull requests
- [ ] Jobs: lint, test, build, deploy
- [ ] Environment variables configured
- [ ] Secrets properly set

---

## ✅ Testing Checklist

### Backend Tests
```bash
cd backend
npm test
```
- [ ] Authentication tests pass
- [ ] Product CRUD tests pass
- [ ] Order processing tests pass
- [ ] Payment integration tests pass

### Frontend Tests
```bash
cd frontend
npm test
```
- [ ] Component tests pass
- [ ] Context tests pass
- [ ] Page tests pass
- [ ] Hook tests pass

### Integration Tests
- [ ] API endpoints respond correctly
- [ ] Database connections work
- [ ] Authentication flow works
- [ ] Payment processing works
- [ ] File uploads work

---

## ✅ Health Checks

### Application Health
```bash
# Backend health
curl http://localhost:5000/api/health

# Frontend accessibility
curl http://localhost:3000

# Database connection
curl http://localhost:5000/api/health/db
```

### Log Monitoring
```bash
# Docker logs
docker-compose logs -f

# Backend logs
docker-compose logs backend

# Frontend logs
docker-compose logs frontend

# Database logs
docker-compose logs mongodb
```

---

## ✅ Performance Optimization

### Database Optimization
- [ ] Indexes created for frequently queried fields
- [ ] Connection pooling configured
- [ ] Query performance monitored

### Application Optimization
- [ ] Image optimization enabled
- [ ] Gzip compression configured
- [ ] Caching headers set
- [ ] CDN configured for static assets

### Container Optimization
- [ ] Multi-stage Docker builds
- [ ] Image sizes optimized
- [ ] Health checks configured
- [ ] Resource limits set

---

## ✅ Troubleshooting Quick Fixes

### Common Issues
**MongoDB Connection Failed**
- Check MONGODB_URI format
- Verify IP whitelist (Atlas)
- Test with MongoDB Compass

**JWT Token Issues**
- Ensure JWT_SECRET is 32+ characters
- Check token expiration times
- Verify refresh token setup

**Stripe Webhook Issues**
- Verify webhook URL is accessible
- Check webhook signing secret
- Test with Stripe CLI

**CORS Errors**
- Verify CLIENT_URL in backend/.env
- Check CORS configuration
- Ensure credentials: true for cookies

**Docker Build Issues**
- Clear Docker cache: `docker system prune -a`
- Rebuild with no cache: `docker-compose build --no-cache`
- Check disk space: `df -h`

---

## ✅ Final Verification

### Functional Tests
- [ ] User registration works
- [ ] User login works
- [ ] Product browsing works
- [ ] Add to cart works
- [ ] Checkout process works
- [ ] Payment processing works
- [ ] Order history works
- [ ] Admin panel works

### Security Tests
- [ ] Unauthorized access blocked
- [ ] SQL injection prevented
- [ ] XSS protection enabled
- [ ] CSRF protection active
- [ ] Rate limiting working
- [ ] Input validation working

### Performance Tests
- [ ] Page load times acceptable
- [ ] API response times < 500ms
- [ ] Database queries optimized
- [ ] Memory usage stable
- [ ] CPU usage normal

---

## 🎯 Success Criteria

When all items in this checklist are completed:

1. **Application accessible** at http://localhost:3000
2. **API responding** at http://localhost:5000/api/health
3. **Admin login** working with seeded credentials
4. **Database connected** and populated with seed data
5. **All services running** without errors in logs
6. **Tests passing** for both frontend and backend
7. **Environment variables** properly configured
8. **Ready for production** deployment

---

**Last Updated:** November 6, 2025  
**Version:** 1.0.0  
**Author:** MiniMax Agent
