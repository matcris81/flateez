import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { connectDB } from './config/database.js';
import { User } from './models/User.js';
import { seedDemoData } from './scripts/seed.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import propertyRoutes from './routes/property.routes.js';
import messageRoutes from './routes/message.routes.js';
import renterRoutes from './routes/renter.routes.js';
import savedRoutes from './routes/saved.routes.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
// Loopback by default; the container image sets HOST=0.0.0.0 behind the load balancer.
const HOST = process.env.HOST || '127.0.0.1';

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/renters', renterRoutes);
app.use('/api/saved', savedRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Rental Connect API is running' });
});

// In production the built React app is served from the same origin as the API
const clientDist = process.env.CLIENT_DIST;
if (clientDist) {
  app.use(express.static(clientDist, { index: false, maxAge: '1h' }));
  app.get(/^(?!\/api\/).*/, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

const start = async () => {
  await connectDB();

  if (process.env.SEED_DEMO_DATA === 'true' && (await User.estimatedDocumentCount()) === 0) {
    console.log('Database is empty, seeding demo data');
    await seedDemoData();
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server running on ${HOST}:${PORT}`);
  });
};

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
