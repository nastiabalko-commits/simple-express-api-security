// src/routes/products.js

const express = require('express');
const Products = require('../data/products');
const authRequired = require('./auth').authRequired;


const {
  validateRequest,
  productValidation,
  sanitizeInput,
  preventNoSQLInjection,
} = require('../middleware/validationMiddleware');

const router = express.Router();

/**
 * GET /api/products
 */
router.get('/', (req, res) => {
  const result = Products.getAll(req.query);
  res.json(result);
});

/**
 * GET /api/products/user/my-products
 * protected
 */
router.get('/user/my-products', authRequired, (req, res) => {
  const data = Products.getByUser(req.user.id);
  res.json({ success: true, count: data.length, data });
});

/**
 * GET /api/products/:id
 */
router.get('/:id', (req, res) => {
  const item = Products.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Product not found' });
  res.json(item);
});

/**
 * POST /api/products
 * protected + validation + sanitization
 */
router.post(
  '/',
  authRequired,
  sanitizeInput,
  preventNoSQLInjection,
  validateRequest(productValidation),
  (req, res) => {
    const created = Products.create(req.body, req.user);
    res.status(201).json(created);
  }
);

/**
 * PUT /api/products/:id
 * protected + validation + sanitization
 */
router.put(
  '/:id',
  authRequired,
  sanitizeInput,
  preventNoSQLInjection,
  validateRequest(productValidation),
  (req, res) => {
    const updated = Products.update(req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Product not found' });
    res.json(updated);
  }
);

/**
 * DELETE /api/products/:id
 * protected
 */
router.delete('/:id', authRequired, (req, res) => {
  const ok = Products.remove(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Product not found' });
  res.json({ success: true });
});

module.exports = router;
