import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { corsOptions } from './config/cors';
import { apiLimiter } from './middleware/rate-limit';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import routes from './routes';

const app = express();

// Security
app.use(helmet());
app.use(cors(corsOptions));

// Rate limiting
app.use('/api/', apiLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'AngadiX API is running',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

// API routes
app.use('/api/v1', routes);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Start server
app.listen(env.PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║        🏪 AngadiX POS Server              ║
  ║──────────────────────────────────────────║
  ║  Port:        ${env.PORT}                        ║
  ║  Environment: ${env.NODE_ENV.padEnd(26)}║
  ║  API Base:    /api/v1                    ║
  ╚══════════════════════════════════════════╝
  `);
});

export default app;
