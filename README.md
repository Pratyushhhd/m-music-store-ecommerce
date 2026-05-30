# Harmony Music Store

Full-stack e-commerce platform for musical instruments built with Next.js 15, Express.js, and PostgreSQL.

## Features

- **Authentication**: JWT-based auth with refresh tokens and bcrypt hashing
- **Payments**: eSewa and Khalti integration for Nepal
- **Admin Dashboard**: Product, order, inventory, and analytics management
- **Reviews**: Verified purchase reviews with moderation
- **Google Maps**: Address selection during checkout
- **Responsive Design**: Mobile-first Tailwind CSS UI

## Quick Start

### 1. Database Setup
```bash
createdb musicstore
psql -d musicstore -f database/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 3. Frontend
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

### 4. Git Push
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/music-store.git
git push -u origin main
```

## Default Login
- Admin: admin@musicstore.com / Admin@123
