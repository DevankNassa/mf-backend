Mutual Fund NAV Backend (Node.js + Fastify + Prisma + Redis + BullMQ)

🚀 Quick Start
1. npm install
2. cp .env.example .env
3. npx prisma generate
4. npx prisma migrate dev
5. npm run dev

🚀 How to run it (quickly)
1. Create project
mkdir mf-backend
cd mf-backend
# paste files from canvas
2. Install deps
npm install
3. Setup DB
Install PostgreSQL
Create DB: mf
4. Setup env
cp .env.example .env

Update credentials.

5. Run Prisma
npx prisma generate
npx prisma migrate dev
6. Start server
npm run dev
7. Start worker (separate terminal)
node src/queue/worker.js
8. Seed jobs
node src/scripts/seed.js