// src/middleware/validationMiddleware.js

// ====== VALIDATION SCHEMAS ======
const productValidation = {
  name: { type: 'string', required: true, min: 2, max: 60 },
  category: { type: 'string', required: true, min: 2, max: 40 },
  price: { type: 'number', required: true, min: 0 },
  inStock: { type: 'boolean', required: false },
};

// Для /api/auth/register і /api/auth/login
const authValidation = {
  username: { type: 'string', required: true, min: 3, max: 30 },
  password: { type: 'string', required: true, min: 6, max: 100 },
};

// ====== CORE VALIDATOR ======
function validateRequest(schema) {
  return (req, res, next) => {
    const body = req.body || {};

    for (const [field, rules] of Object.entries(schema)) {
      const value = body[field];

      if (rules.required && (value === undefined || value === null || value === '')) {
        return res.status(400).json({ error: `Field "${field}" is required` });
      }

      if (value === undefined || value === null) continue;

      if (rules.type === 'string') {
        if (typeof value !== 'string') {
          return res.status(400).json({ error: `Field "${field}" must be a string` });
        }
        const trimmed = value.trim();
        if (rules.min && trimmed.length < rules.min) {
          return res.status(400).json({ error: `Field "${field}" is too short` });
        }
        if (rules.max && trimmed.length > rules.max) {
          return res.status(400).json({ error: `Field "${field}" is too long` });
        }
        body[field] = trimmed;
      }

      if (rules.type === 'number') {
        const num = typeof value === 'number' ? value : Number(value);
        if (Number.isNaN(num)) {
          return res.status(400).json({ error: `Field "${field}" must be a number` });
        }
        if (rules.min !== undefined && num < rules.min) {
          return res.status(400).json({ error: `Field "${field}" must be >= ${rules.min}` });
        }
        body[field] = num;
      }

      if (rules.type === 'boolean') {
        if (typeof value !== 'boolean') {
          return res.status(400).json({ error: `Field "${field}" must be a boolean` });
        }
      }
    }

    req.body = body;
    next();
  };
}

// ====== MIDDLEWARE HELPERS ======
function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    for (const key of Object.keys(req.body)) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
      }
    }
  }
  next();
}

function preventNoSQLInjection(req, res, next) {
  const body = req.body;

  if (body && typeof body === 'object') {
    for (const key of Object.keys(body)) {
      if (key.includes('$') || key.includes('.')) {
        return res.status(400).json({ error: 'Invalid field name' });
      }
      const v = body[key];
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        for (const innerKey of Object.keys(v)) {
          if (innerKey.includes('$') || innerKey.includes('.')) {
            return res.status(400).json({ error: 'Invalid field name' });
          }
        }
      }
    }
  }
  next();
}

// ====== READY-TO-USE VALIDATORS (IMPORTANT FOR auth.js) ======
const validateAuthBody = validateRequest(authValidation);

module.exports = {
  // products
  validateRequest,
  productValidation,
  sanitizeInput,
  preventNoSQLInjection,

  // auth
  validateAuthBody,
};
