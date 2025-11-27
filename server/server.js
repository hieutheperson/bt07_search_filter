require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PORT, FRONTEND_URL } = require('./config');
const authRoutes = require('./routes/auth');
const googleRoutes = require('./routes/google');
const productRoutes = require('./routes/product');
const categoryRoutes = require('./routes/category');
const attributeRoutes = require('./routes/attributes');
const passport = require('passport');
require('./utils/init.mongodb');

const app = express();

// Middleware
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// Routes
app.use('/api', authRoutes);
app.use('/api', googleRoutes);
app.use('/api', productRoutes);
app.use('/api', categoryRoutes);
app.use('/api/attributes', attributeRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Frontend URL: ${FRONTEND_URL}`);
});
