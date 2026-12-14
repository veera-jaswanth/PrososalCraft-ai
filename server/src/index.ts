import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Load environment variables (.env)
dotenv.config();

// Import database pool
import pool from './config/db';

// Import route modules
import authRoutes from './routes/auth';
import prospectRoutes from './routes/prospects';
import dashboardRoutes from './routes/dashboard';
import researchRoutes from './routes/research';
import knowledgeRoutes from './routes/knowledge';
import proposalRoutes from './routes/proposals';

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for client (default http://localhost:5173)
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/prospects', prospectRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/research', researchRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/proposals', proposalRoutes);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Global Error Handler caught an error:', err);
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

/**
 * Initialize database schema on server startup by reading and executing schema.sql
 */
const initializeDatabase = async (): Promise<void> => {
  try {
    const candidatePaths = [
      path.resolve(__dirname, './config/schema.sql'),
      path.resolve(__dirname, '../src/config/schema.sql'),
      path.resolve(__dirname, '../schema.sql'),
      path.resolve(__dirname, './schema.sql'),
      path.resolve(process.cwd(), 'src/config/schema.sql'),
      path.resolve(process.cwd(), 'server/src/config/schema.sql'),
      path.resolve(process.cwd(), 'schema.sql'),
      path.resolve(process.cwd(), 'server/schema.sql'),
    ];

    const schemaPath = candidatePaths.find((p) => fs.existsSync(p));

    if (schemaPath) {
      console.log(`Loading database schema from: ${schemaPath}`);
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(schemaSql);
      console.log('Database tables initialized successfully.');
    } else {
      console.warn('Notice: schema.sql was not found in expected locations. Skipping automatic table migration.');
    }
  } catch (error) {
    console.error('Error during database schema initialization:', error);
  }
};

/**
 * Start the Express server
 */
const startServer = async () => {
  await initializeDatabase();

  app.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(` ProposalCraft AI Server is running!    `);
    console.log(` Port: ${PORT}                           `);
    console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(` URL: http://localhost:${PORT}          `);
    console.log(`=========================================`);
  });
};

startServer();

export default app;
