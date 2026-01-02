const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const authRoutes = require('./routes/auth');
const productsRoutes = require('./routes/products');

const app = express();
const PORT = 5000;

// middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);

// root route
app.get('/', (req, res) => {
  res.json({
    message: 'REST API is running',
    endpoints: ['/api/status']
  });
});

// status route
app.get('/api/status', (req, res) => {
  res.json({ status: 'OK' });
});

// start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
