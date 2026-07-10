require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const connectDB = require('../url-shortner/config/db');
const urlRoutes = require('../url-shortner/routes/urlRoutes');
const { redirectUrl } = require('../url-shortner/controllers/urlController');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/url', urlRoutes);

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'URL shortener is running',
  });
});

app.get('/:shortCode', redirectUrl);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use((error, _req, res, _next) => {
  console.error('Unhandled server error:', error);

  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
});

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on ${process.env.BASE_URL || `http://localhost:${PORT}`}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
};

startServer();
