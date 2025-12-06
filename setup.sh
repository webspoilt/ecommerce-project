#!/bin/bash

# E-commerce Platform Setup Script
# Author: MiniMax Agent
# Date: November 6, 2025

set -e

echo "🚀 E-commerce Platform Setup Script"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
check_prerequisites() {
    print_status "Checking prerequisites..."
    
    local missing_tools=()
    
    if ! command_exists node; then
        missing_tools+=("Node.js")
    else
        NODE_VERSION=$(node --version | cut -d'v' -f2)
        print_success "Node.js $NODE_VERSION found"
    fi
    
    if ! command_exists npm; then
        missing_tools+=("npm")
    else
        NPM_VERSION=$(npm --version)
        print_success "npm $NPM_VERSION found"
    fi
    
    if ! command_exists git; then
        missing_tools+=("git")
    else
        GIT_VERSION=$(git --version | cut -d' ' -f3)
        print_success "Git $GIT_VERSION found"
    fi
    
    if ! command_exists docker; then
        missing_tools+=("Docker")
    else
        DOCKER_VERSION=$(docker --version | cut -d' ' -f3 | cut -d',' -f1)
        print_success "Docker $DOCKER_VERSION found"
    fi
    
    if ! command_exists docker-compose; then
        missing_tools+=("Docker Compose")
    else
        COMPOSE_VERSION=$(docker-compose --version | cut -d' ' -f3 | cut -d',' -f1)
        print_success "Docker Compose $COMPOSE_VERSION found"
    fi
    
    if [ ${#missing_tools[@]} -ne 0 ]; then
        print_error "Missing required tools: ${missing_tools[*]}"
        print_error "Please install the missing tools and run this script again."
        exit 1
    fi
    
    print_success "All prerequisites are installed!"
}

# Install dependencies
install_dependencies() {
    print_status "Installing dependencies..."
    
    # Install root dependencies
    print_status "Installing root dependencies..."
    npm install
    
    # Install backend dependencies
    print_status "Installing backend dependencies..."
    cd backend
    npm install
    cd ..
    
    # Install frontend dependencies
    print_status "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
    
    print_success "All dependencies installed successfully!"
}

# Setup environment files
setup_environment() {
    print_status "Setting up environment files..."
    
    # Backend environment
    if [ ! -f "backend/.env" ]; then
        if [ -f "backend/.env.example" ]; then
            cp backend/.env.example backend/.env
            print_success "Created backend/.env from example"
            print_warning "Please configure backend/.env with your actual values"
        else
            print_warning "backend/.env.example not found"
        fi
    else
        print_success "backend/.env already exists"
    fi
    
    # Frontend environment
    if [ ! -f "frontend/.env" ]; then
        if [ -f "frontend/.env.example" ]; then
            cp frontend/.env.example frontend/.env
            print_success "Created frontend/.env from example"
            print_warning "Please configure frontend/.env with your actual values"
        else
            print_warning "frontend/.env.example not found"
        fi
    else
        print_success "frontend/.env already exists"
    fi
    
    # Root environment
    if [ ! -f ".env" ]; then
        if [ -f ".env.example" ]; then
            cp .env.example .env
            print_success "Created .env from example"
            print_warning "Please configure .env with your actual values"
        else
            print_warning ".env.example not found"
        fi
    else
        print_success ".env already exists"
    fi
}

# Create .gitignore if it doesn't exist
setup_gitignore() {
    if [ ! -f ".gitignore" ]; then
        cat > .gitignore << 'EOF'
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
logs
*.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# nyc test coverage
.nyc_output

# Dependency directories
jspm_packages/

# Optional npm cache directory
.npm

# Optional eslint cache
.eslintcache

# Microbundle cache
.rpt2_cache/
.rts2_cache_cjs/
.rts2_cache_es/
.rts2_cache_umd/

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env

# next.js build output
.next

# Nuxt.js build output
.nuxt

# Gatsby files
.cache/
public

# Vuepress build output
.vuepress/dist

# Serverless directories
.serverless

# FuseBox cache
.fusebox/

# DynamoDB Local files
.dynamodb/

# TernJS port file
.tern-port

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Docker
.dockerignore

# Database
*.db
*.sqlite
*.sqlite3

# Uploads
uploads/
public/uploads/

# Build outputs
dist/
build/

# Testing
.coverage
test-results/
EOF
        print_success "Created .gitignore file"
    else
        print_success ".gitignore already exists"
    fi
}

# Build Docker images
build_docker_images() {
    print_status "Building Docker images..."
    
    if command_exists docker && command_exists docker-compose; then
        docker-compose build --no-cache
        print_success "Docker images built successfully!"
    else
        print_warning "Docker not available, skipping Docker build"
    fi
}

# Create admin user
create_admin_user() {
    print_status "Setting up admin user..."
    
    if [ -f "backend/scripts/seed.js" ]; then
        print_status "To create an admin user, run the following command:"
        print_status "cd backend && npm run seed"
        print_warning "Default admin credentials: admin@ecommerce.com / Admin123!"
        print_warning "Change these credentials immediately after first login!"
    else
        print_warning "Seed script not found"
    fi
}

# Test local setup
test_setup() {
    print_status "Testing local setup..."
    
    # Check if package.json files exist
    if [ -f "package.json" ] && [ -f "backend/package.json" ] && [ -f "frontend/package.json" ]; then
        print_success "All package.json files found"
    else
        print_error "Missing package.json files"
        return 1
    fi
    
    # Check if server.js exists
    if [ -f "backend/server.js" ]; then
        print_success "Backend server file found"
    else
        print_error "Backend server file not found"
        return 1
    fi
    
    # Check if App.js exists
    if [ -f "frontend/src/App.js" ]; then
        print_success "Frontend App file found"
    else
        print_error "Frontend App file not found"
        return 1
    fi
    
    # Check if Docker files exist
    if [ -f "docker-compose.yml" ] && [ -f "Dockerfile.backend" ] && [ -f "Dockerfile.frontend" ]; then
        print_success "Docker configuration files found"
    else
        print_warning "Some Docker configuration files are missing"
    fi
    
    print_success "Setup test completed successfully!"
}

# Print next steps
print_next_steps() {
    echo ""
    echo "🎉 Setup completed successfully!"
    echo "=================================="
    echo ""
    echo "📋 Next Steps:"
    echo ""
    echo "1. Configure Environment Variables:"
    echo "   - Edit backend/.env with your database, JWT, Stripe, and email settings"
    echo "   - Edit frontend/.env with your API URLs and configuration"
    echo "   - Edit .env with Docker and production settings"
    echo ""
    echo "2. Start the Application:"
    echo "   Local Development:"
    echo "   - Start backend: cd backend && npm run dev"
    echo "   - Start frontend: cd frontend && npm start"
    echo ""
    echo "   Docker Deployment:"
    echo "   - docker-compose up -d"
    echo ""
    echo "3. Create Admin User:"
    echo "   - cd backend && npm run seed"
    echo ""
    echo "4. Access the Application:"
    echo "   - Frontend: http://localhost:3000"
    echo "   - Backend API: http://localhost:5000"
    echo "   - Admin Panel: http://localhost:3000/admin"
    echo ""
    echo "5. Production Deployment:"
    echo "   - Follow the DEPLOYMENT_GUIDE.md for production setup"
    echo "   - Configure CI/CD with GitHub Actions"
    echo ""
    echo "📚 Documentation:"
    echo "   - Complete guide: DEPLOYMENT_GUIDE.md"
    echo "   - API documentation: Available at /api/docs when running"
    echo ""
    echo "🔧 Troubleshooting:"
    echo "   - Check application logs: docker-compose logs -f"
    echo "   - Health checks: curl http://localhost:5000/api/health"
    echo "   - Database connection: Check MongoDB settings"
    echo ""
    print_success "Happy coding! 🚀"
}

# Main setup function
main() {
    echo ""
    print_status "Starting E-commerce Platform Setup..."
    echo ""
    
    # Check if we're in the right directory
    if [ ! -f "package.json" ]; then
        print_error "package.json not found. Please run this script from the project root directory."
        exit 1
    fi
    
    # Run setup steps
    check_prerequisites
    install_dependencies
    setup_environment
    setup_gitignore
    build_docker_images
    create_admin_user
    test_setup
    print_next_steps
}

# Run main function
main "$@"
