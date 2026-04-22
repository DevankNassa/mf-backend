Mutual Fund NAV Backend & Frontend

A complete mutual fund data platform with backend API and React frontend for viewing NAV history and performance.

## 🏗️ Architecture

- **Backend**: Node.js + Fastify + Prisma + PostgreSQL + Redis + BullMQ
- **Frontend**: React + TypeScript + Vite + Tailwind CSS + Recharts
- **Queue**: BullMQ for background job processing
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis for job queuing

## 🚀 Quick Start (Full Stack)

### Backend Setup
1. Install dependencies: `npm install`
2. Setup environment: `cp .env.example .env` (edit database/redis URLs)
3. Setup database: `npm run migrate`
4. Seed data: `npm run seed`
5. Start backend: `npm start`

### Frontend Setup
1. Navigate to frontend: `cd frontend`
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`
4. Open [http://localhost:3001](http://localhost:3001)

## 📊 Features

### Backend API
- ✅ Fetch NAV data from mfapi.in
- ✅ Store historical NAV data in PostgreSQL
- ✅ Background job processing with BullMQ
- ✅ RESTful API endpoints
- ✅ Health checks and monitoring
- ✅ Graceful shutdown handling

### Frontend Dashboard
- ✅ Browse available mutual fund schemes
- ✅ Select multiple schemes for comparison
- ✅ Interactive NAV history charts
- ✅ Individual scheme detail views
- ✅ Responsive design for all devices
- ✅ Real-time data fetching

## 🔗 API Endpoints

### Health & Monitoring
- `GET /api/v1/health` - System health check
- `GET /api/v1/jobs/queue-stats` - Queue statistics
- `GET /api/v1/jobs/status/:jobId` - Job status tracking

### NAV Data
- `GET /api/v1/nav/:schemeCode` - NAV history for scheme
- `GET /api/v1/nav/:schemeCode/latest` - Latest NAV for scheme
- `POST /api/v1/jobs/update/:schemeCode` - Queue NAV update

### Scheme Management
- `GET /api/v1/seed/schemes` - Fetch & seed schemes from API
- `GET /api/v1/seed/schemes/list` - List all schemes
- `GET /api/v1/seed/schemes/count` - Count of schemes

## 🛠️ Development

### Backend Scripts
- `npm start` - Start production server
- `npm run dev` - Development mode
- `npm run migrate` - Run Prisma migrations
- `npm run seed` - Seed database with schemes

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 📁 Project Structure

```
mf-backend/
├── prisma/              # Database schema & migrations
├── src/
│   ├── config/         # Configuration files
│   ├── jobs/           # BullMQ job handlers
│   ├── modules/        # Route modules
│   ├── queue/          # Queue setup & worker
│   ├── routes/         # Additional API routes
│   ├── scheduler/      # Cron job scheduler
│   ├── scripts/        # Database seeding
│   └── services/       # External API clients
├── frontend/           # React frontend
│   ├── src/
│   │   ├── components/ # UI components
│   │   ├── pages/      # Route components
│   │   └── ...
│   └── ...
└── ...
```

## 🔧 Configuration

### Environment Variables (.env)
```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/mf_db"

# Redis
REDIS_URL="redis://localhost:6379"

# Server
PORT=3000
HOST=0.0.0.0
NODE_ENV=development

# Cron Scheduler
CRON_TIME="0 9 * * *"  # 9 AM daily

# Logging
LOG_LEVEL=info
```

## 🚀 Deployment

1. **Database**: Setup PostgreSQL database
2. **Redis**: Setup Redis instance
3. **Backend**: Build and deploy Node.js app
4. **Frontend**: Build React app (`npm run build`) and serve static files
5. **Reverse Proxy**: Configure nginx/Caddy for both services

## 📈 Monitoring

- Health checks: `GET /api/v1/health`
- Job monitoring: BullMQ dashboard (optional)
- Logs: Winston structured logging
- Metrics: Queue depth, success/failure rates

---

**Backend**: Runs on `http://localhost:3000`  
**Frontend**: Runs on `http://localhost:3001`

