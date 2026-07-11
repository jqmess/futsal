require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { sequelize } = require('./models');
const { sanitizeInput } = require('./middleware/sanitize');

const authRoutes = require('./routes/auth');
const fieldRoutes = require('./routes/fields');
const bookingRoutes = require('./routes/bookings');
const paymentRoutes = require('./routes/payments');
const adminRoutes = require('./routes/admin');
const reportRoutes = require('./routes/reports');
const setupRoutes = require('./routes/setup');

const app = express();

// Middleware dasar (sebelum CORS)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sanitize input untuk XSS protection - TAMBAHKAN SETELAH body parser
app.use(sanitizeInput);

// Konfigurasi CORS - HARUS SEBELUM HELMET
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:5001',
      process.env.FRONTEND_URL
    ].filter(Boolean);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // Untuk development, izinkan semua
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Range', 'X-Content-Range']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // Handle preflight

// Helmet dengan konfigurasi yang tidak terlalu ketat
app.use(helmet({
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false
}));

app.use(morgan('dev'));

// Static files
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Routes
app.use('/api/setup', setupRoutes);  // Setup route (untuk initial setup)
app.use('/api/auth', authRoutes);
app.use('/api/fields', fieldRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportRoutes);

// Tangani 404
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

// Error handling middleware - IMPROVED
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  // Jangan expose error detail di production
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  res.status(err.status || 500).json({ 
    message: isDevelopment ? err.message : 'Terjadi kesalahan server',
    ...(isDevelopment && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 5000;
sequelize.sync({ alter: true }).then(() => {
  console.log('Database connected & synced');
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
