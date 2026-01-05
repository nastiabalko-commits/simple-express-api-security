const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const authRoutes = require('./routes/auth');
const productsRoutes = require('./routes/products');

const app = express();
const PORT = 5000;

const { validateAuthBody, validateProductBody } = require("./middleware/validationMiddleware");
const { xssFilter } = require("./middleware/xssFilter");
const { bodySizeGuard, noSqlInjectionGuard, rateLimit } = require("./middleware/securityMiddleware");

// middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: "100kb" })); 
app.use(bodySizeGuard(20000));             
app.use(noSqlInjectionGuard);              
app.use(xssFilter);                       
app.use(rateLimit({ windowMs: 60_000, max: 60 })); 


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
