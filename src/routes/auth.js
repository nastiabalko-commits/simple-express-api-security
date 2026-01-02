// src/routes/auth.js
const express = require('express');
const Users = require('../data/users');

const router = express.Router();

// Middleware: витягнути користувача по Bearer токену
function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'No token. Use Authorization: Bearer <token>' });
  }

  const user = Users.verifyToken(token);
  if (!user) return res.status(401).json({ error: 'Invalid token' });

  req.user = user;
  next();
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin only' });
  }
  next();
}

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { username, email, password } = req.body || {};

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'username, email, password are required' });
  }

  const existing = Users.findByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'Email already exists' });
  }

  const created = Users.create({ username, email, password, role: 'user' });
  const token = Users.issueToken(created.id);

  res.status(201).json({ user: created, token });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const user = Users.findByEmail(email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = Users.validatePassword(user, password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = Users.issueToken(user.id);
  res.json({
    user: { id: user.id, username: user.username, email: user.email, role: user.role },
    token
  });
});

// GET /api/auth/profile (потрібен токен)
router.get('/profile', authRequired, (req, res) => {
  const u = req.user;
  res.json({ id: u.id, username: u.username, email: u.email, role: u.role });
});

// GET /api/auth/users (тільки admin)
router.get('/users', authRequired, adminOnly, (req, res) => {
  res.json({ users: Users.getAll() });
});

module.exports = router;
module.exports.authRequired = authRequired; // стане в пригоді для products
