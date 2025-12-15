import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/database.js';
import authRoutes from './routes/auth.js';
import streamRoutes from './routes/streams.js';
import statsRoutes from './routes/stats.js';
import donationsRoutes from './routes/donations.js';

// Load environment variables
dotenv.config();

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
// Webhook route MUST come before express.json()
app.use(
  '/api/donations/webhook',
  express.raw({ type: 'application/json' }),
  donationsRoutes,
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/streams', streamRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/donations', donationsRoutes);

// Connect to database
await connectDB();

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
