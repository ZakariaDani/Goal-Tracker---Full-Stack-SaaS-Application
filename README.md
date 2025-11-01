# 💰 Savings Goal Tracker - Full Stack SaaS Application

A modern, feature-rich full-stack SaaS application for tracking savings goals with multi-currency support, analytics, subscriptions, and OAuth authentication.

![Next.js](https://img.shields.io/badge/Next.js-15.5.6-black)
![React](https://img.shields.io/badge/React-19.1.0-blue)
![NestJS](https://img.shields.io/badge/NestJS-11.x-red)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-cyan)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Latest-blue)
![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Docker Deployment](#docker-deployment)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [License](#license)

## 🌟 Overview

Savings Goal Tracker is a comprehensive personal finance SaaS application that helps users manage multiple savings goals with advanced features including:

- **Multi-tenant Architecture**: Secure user isolation with role-based access control
- **Subscription Plans**: FREE and PRO tiers with feature gating
- **OAuth Integration**: Google and Facebook authentication
- **Advanced Analytics**: Detailed insights and export capabilities
- **Multi-Currency**: Support for 100+ currencies with real-time conversion
- **Internationalization**: Support for English, French, and Arabic (with RTL)
- **Dark Mode**: Automatic theme detection with manual override
- **Responsive Design**: Works on desktop, tablet, and mobile

## ✨ Features

### 🔐 Authentication & Authorization

- **Email/Password Authentication**: Secure user registration and login
- **OAuth Providers**: Google and Facebook integration
- **JWT-based Sessions**: Secure token-based authentication
- **Role-Based Access**: User and Admin roles with proper authorization
- **Admin Panel**: User management for administrators

### 💳 Subscription Management

- **FREE Plan**:
  - Up to 3 goals
  - Basic deposit tracking
  - Standard analytics
- **PRO Plan**:
  - Unlimited goals
  - Advanced analytics dashboard
  - Goal templates library
  - Export to PDF & CSV
  - Priority support
  - Monthly ($9.99) or Yearly ($99.99) billing

- **Automatic Expiration**: Background job checks and expires subscriptions
- **Upgrade Modal**: Smart prompts when reaching plan limits

### 📊 Goal & Deposit Management

- Create and manage multiple savings goals
- Track deposits with custom amounts and dates
- Visual progress bars and achievement tracking
- Goal templates for common savings objectives
- Multi-currency support (USD, EUR, GBP, CAD, JPY, etc.)
- Category organization
- Detailed statistics per goal

### 📈 Analytics & Insights

- **Basic Analytics** (All users):
  - Total savings across all goals
  - Goal completion percentages
  - Recent deposit history
  - Summary cards with key metrics

- **Advanced Analytics** (PRO only):
  - Savings trends over time
  - Category-based analysis
  - Goal achievement predictions
  - Custom date range analysis

### 📤 Export Features (PRO only)

- **PDF Export**: Professional reports with charts and summaries
- **CSV Export**: Spreadsheet-compatible data export
- Custom date ranges and filtering options

### 🌍 Internationalization

- **Languages**: English, French, Arabic
- **RTL Support**: Automatic layout adjustment for Arabic
- **Currency Formatting**: Localized currency display
- **Date Formatting**: Regional date formats

### 🎨 User Interface

- **Modern Design**: Built with Shadcn/UI and Tailwind CSS
- **Dark Mode**: System preference detection with manual toggle
- **Responsive**: Mobile-first design approach
- **Animations**: Smooth transitions and interactions
- **Toast Notifications**: Real-time feedback for actions
- **Confirmation Dialogs**: Safe destructive action handling

## 🛠 Tech Stack

### Frontend

- **[Next.js 15.5.6](https://nextjs.org/)** - React framework with App Router
- **[React 19.1.0](https://react.dev/)** - UI library
- **[TypeScript 5.x](https://www.typescriptlang.org/)** - Type safety
- **[Tailwind CSS 4.x](https://tailwindcss.com/)** - Utility-first CSS
- **[Shadcn/UI](https://ui.shadcn.com/)** - Component library
- **[Redux Toolkit](https://redux-toolkit.js.org/)** - State management
- **[Axios](https://axios-http.com/)** - HTTP client
- **[next-intl](https://next-intl-docs.vercel.app/)** - Internationalization
- **[next-themes](https://github.com/pacocoursey/next-themes)** - Theme management
- **[Recharts](https://recharts.org/)** - Data visualization
- **[Sonner](https://sonner.emilkowal.ski/)** - Toast notifications

### Backend

- **[NestJS 11.x](https://nestjs.com/)** - Progressive Node.js framework
- **[TypeScript 5.x](https://www.typescriptlang.org/)** - Type safety
- **[Prisma 6.x](https://www.prisma.io/)** - ORM for database
- **[PostgreSQL](https://www.postgresql.org/)** - Database
- **[Passport](http://www.passportjs.org/)** - Authentication middleware
- **[JWT](https://jwt.io/)** - Token-based authentication
- **[bcrypt](https://github.com/kelektiv/node.bcrypt.js)** - Password hashing
- **[@nestjs/schedule](https://docs.nestjs.com/techniques/task-scheduling)** - Cron jobs
- **[class-validator](https://github.com/typestack/class-validator)** - DTO validation
- **[json2csv](https://github.com/zemirco/json2csv)** - CSV export
- **[pdfkit](https://pdfkit.org/)** - PDF generation

### Development Tools

- **[ESLint](https://eslint.org/)** - Code linting
- **[Prettier](https://prettier.io/)** - Code formatting
- **[Docker](https://www.docker.com/)** - Containerization
- **[Docker Compose](https://docs.docker.com/compose/)** - Multi-container orchestration

## 📁 Project Structure

```
deposit-app/
├── frontend/                    # Next.js Frontend Application
│   ├── app/                     # Next.js App Router
│   │   ├── admin/              # Admin panel pages
│   │   ├── analytics/          # Analytics pages
│   │   ├── api/                # API routes (legacy)
│   │   ├── auth/               # Auth callback pages
│   │   ├── goals/              # Goal pages
│   │   ├── login/              # Login page
│   │   ├── register/           # Register page
│   │   └── page.tsx            # Home/Dashboard
│   ├── components/             # React components
│   │   ├── auth/               # Auth guards
│   │   ├── debug/              # Debug components
│   │   ├── features/           # Feature components
│   │   ├── layout/             # Layout components
│   │   ├── providers/          # Context providers
│   │   ├── shared/             # Shared components
│   │   └── ui/                 # UI primitives (Shadcn)
│   ├── hooks/                  # Custom React hooks
│   ├── lib/                    # Utilities and API clients
│   │   ├── api/                # API client functions
│   │   ├── slices/             # Redux slices
│   │   └── store.ts            # Redux store
│   ├── messages/               # i18n translations
│   ├── types/                  # TypeScript types
│   └── package.json
│
├── backend/                     # NestJS Backend Application
│   ├── src/
│   │   ├── auth/               # Authentication module
│   │   │   ├── decorators/    # Custom decorators
│   │   │   ├── dto/           # Data transfer objects
│   │   │   ├── guards/        # Auth guards
│   │   │   └── strategies/    # Passport strategies
│   │   ├── deposits/           # Deposits module
│   │   ├── goals/              # Goals module
│   │   │   ├── dto/           # DTOs
│   │   │   ├── analytics.controller.ts
│   │   │   ├── analytics.service.ts
│   │   │   ├── export.controller.ts
│   │   │   └── export.service.ts
│   │   ├── subscriptions/      # Subscriptions module
│   │   │   ├── dto/           # DTOs
│   │   │   ├── guards/        # Plan guards
│   │   │   └── subscriptions.service.ts
│   │   ├── users/              # Users module
│   │   ├── prisma/             # Prisma service
│   │   └── main.ts             # Entry point
│   ├── prisma/
│   │   ├── migrations/         # Database migrations
│   │   └── schema.prisma       # Database schema
│   └── package.json
│
├── docker-compose.yml          # Docker orchestration
├── package.json                # Root workspace config
└── README.md                   # This file
```

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **npm** 9.x or higher (comes with Node.js)
- **PostgreSQL** 14.x or higher ([Download](https://www.postgresql.org/download/))
- **Git** ([Download](https://git-scm.com/downloads))
- **Docker** (optional, for containerized deployment) ([Download](https://www.docker.com/))

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd deposit-app
```

### 2. Install Dependencies

Install dependencies for both frontend and backend:

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
cd ..
```

### 3. Set Up PostgreSQL Database

Create a PostgreSQL database for the application:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE deposit_app;

# Create user (optional)
CREATE USER deposit_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE deposit_app TO deposit_user;

# Exit psql
\q
```

Or use the provided script:

```bash
chmod +x setup-database.sh
./setup-database.sh
```

## ⚙️ Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cd backend
touch .env
```

Add the following configuration:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/deposit_app?schema=public"

# Server Configuration
PORT=3001
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# OAuth - Google (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3001/api/auth/google/callback

# OAuth - Facebook (Optional)
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
FACEBOOK_CALLBACK_URL=http://localhost:3001/api/auth/facebook/callback

# OAuth Redirect URL
OAUTH_REDIRECT_URL=http://localhost:3000/auth/callback
```

### Frontend Environment Variables

Create a `.env.local` file in the `frontend` directory:

```bash
cd frontend
touch .env.local
```

Add the following configuration:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# App Configuration
NODE_ENV=development

# Data Directory (for local file storage - optional)
DATA_DIR=./data
```

### Run Database Migrations

After configuring the database, run Prisma migrations:

```bash
cd backend
npx prisma generate
npx prisma migrate deploy
# or for development
npx prisma migrate dev
cd ..
```

## 🏃 Running the Application

### Development Mode

#### Option 1: Run Both Services Simultaneously (Recommended)

From the root directory:

```bash
npm run dev
```

This will start:

- Frontend: http://localhost:3000
- Backend: http://localhost:3001

#### Option 2: Run Services Individually

**Terminal 1 - Backend:**

```bash
cd backend
npm run start:dev
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm run dev
```

### Production Mode

#### Build Both Applications

```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

#### Run Production Builds

```bash
# Backend
cd backend
npm run start:prod

# Frontend
cd frontend
npm run start
```

## 🐳 Docker Deployment

### Using Docker Compose (Recommended)

Build and start all services:

```bash
docker-compose up -d
```

View logs:

```bash
docker-compose logs -f
```

Stop services:

```bash
docker-compose down
```

Access the application:

- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- PostgreSQL: localhost:5432

### Using Individual Dockerfiles

**Backend:**

```bash
cd backend
docker build -t deposit-app-backend .
docker run -p 3001:3001 --env-file .env deposit-app-backend
```

**Frontend:**

```bash
cd frontend
docker build -t deposit-app-frontend .
docker run -p 3000:3000 --env-file .env.local deposit-app-frontend
```

## 📚 API Documentation

### Base URL

```
http://localhost:3001/api
```

### Authentication Endpoints

```http
POST   /api/auth/register          # Register new user
POST   /api/auth/login             # Login with email/password
GET    /api/auth/me                # Get current user
GET    /api/auth/google            # Initiate Google OAuth
GET    /api/auth/google/callback   # Google OAuth callback
GET    /api/auth/facebook          # Initiate Facebook OAuth
GET    /api/auth/facebook/callback # Facebook OAuth callback
```

### Goals Endpoints

```http
GET    /api/goals                  # List all user goals
POST   /api/goals                  # Create a new goal
GET    /api/goals/:id              # Get specific goal
PUT    /api/goals/:id              # Update a goal
DELETE /api/goals/:id              # Delete a goal
GET    /api/goals/stats            # Get overall statistics
GET    /api/goals/templates        # Get goal templates (PRO)
```

### Deposits Endpoints

```http
GET    /api/deposits               # List all deposits
POST   /api/deposits               # Create a deposit
PUT    /api/deposits/:id           # Update a deposit
DELETE /api/deposits/:id           # Delete a deposit
```

### Subscriptions Endpoints

```http
GET    /api/subscriptions/current  # Get current subscription
POST   /api/subscriptions/upgrade  # Upgrade to PRO
POST   /api/subscriptions/cancel   # Cancel subscription
GET    /api/subscriptions/plans    # Get available plans
POST   /api/subscriptions/refresh  # Refresh subscription status
```

### Analytics Endpoints (PRO)

```http
GET    /api/analytics/advanced     # Get advanced analytics
GET    /api/analytics/trends       # Get savings trends
```

### Export Endpoints (PRO)

```http
POST   /api/export/pdf             # Export goals to PDF
POST   /api/export/csv             # Export goals to CSV
```

### Admin Endpoints

```http
GET    /api/users                  # List all users (Admin only)
PUT    /api/users/:id              # Update user (Admin only)
DELETE /api/users/:id              # Delete user (Admin only)
```

### Authentication

All protected endpoints require JWT authentication. Include the token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

## 🗄️ Database Schema

### Main Entities

- **User**: User accounts with authentication
- **Goal**: Savings goals with targets
- **Deposit**: Individual deposits towards goals
- **Subscription**: User subscription plans
- **Session**: User sessions for JWT
- **Account**: OAuth provider accounts
- **Verification**: Email and password verification

### Relationships

- User → Goals (one-to-many)
- User → Subscriptions (one-to-many)
- User → Sessions (one-to-many)
- User → Accounts (one-to-many)
- Goal → Deposits (one-to-many)

### View Schema

To view the database schema:

```bash
cd backend
npx prisma studio
```

This opens a web-based database browser at http://localhost:5555

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

### Frontend Tests

```bash
cd frontend

# Run tests
npm run test

# Run with coverage
npm run test:coverage
```

## 🚀 Deployment

### Environment Variables for Production

Update the following for production:

**Backend (.env):**

- Change `JWT_SECRET` to a strong random string
- Update `DATABASE_URL` to your production database
- Set `NODE_ENV=production`
- Configure OAuth callback URLs for your domain
- Update `FRONTEND_URL` to your production frontend URL

**Frontend (.env.local):**

- Update `NEXT_PUBLIC_API_URL` to your production API URL
- Set `NODE_ENV=production`

### Deployment Platforms

#### Deploy Frontend to Vercel

```bash
cd frontend
vercel --prod
```

#### Deploy Backend to Railway

```bash
cd backend
railway up
```

Or use the provided script:

```bash
chmod +x deploy-railway.sh
./deploy-railway.sh
```

#### Deploy to Render

Use the included `render.yaml` configuration.

### Database Migrations in Production

```bash
cd backend
npx prisma migrate deploy
```

## 📦 Available Scripts

### Root Directory

```bash
npm run dev              # Run both frontend and backend
npm run build            # Build both applications
npm run clean            # Clean all node_modules and builds
```

### Backend

```bash
npm run start            # Start production server
npm run start:dev        # Start development server with watch mode
npm run start:debug      # Start with debug mode
npm run build            # Build the application
npm run lint             # Lint the code
npm run test             # Run unit tests
npm run test:e2e         # Run e2e tests
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run database migrations
npm run prisma:studio    # Open Prisma Studio
```

### Frontend

```bash
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Lint the code
```

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure token-based authentication
- **CORS Protection**: Configured for specific origins
- **Input Validation**: class-validator for all DTOs
- **SQL Injection Prevention**: Prisma ORM parameterized queries
- **XSS Protection**: React built-in escaping
- **CSRF Protection**: Token-based authentication
- **Environment Variables**: Sensitive data externalized
- **Role-Based Access**: Admin and user roles with guards

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework
- [NestJS](https://nestjs.com/) - The backend framework
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [Shadcn/UI](https://ui.shadcn.com/) - Beautiful component library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

## 📧 Support

For issues, questions, or suggestions:

- Open an issue on GitHub
- Contact the development team

---

**Built with ❤️ using Next.js, NestJS, TypeScript, and PostgreSQL**
