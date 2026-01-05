// src/routes/auth.js
const express = require("express");
const Users = require("../data/users");
const { validateAuthBody } = require("../middleware/validationMiddleware");

const router = express.Router();

/**
 * Middleware: requires Bearer token
 */
function authRequired(req, res, next) {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");

  if (type !== "Bearer" || !token) {
    return res
      .status(401)
      .json({ error: "No token. Use Authorization: Bearer <token>" });
  }

  // шукаємо користувача по токену
  if (typeof Users.findByToken !== "function") {
    return res.status(500).json({
      error: "Users.findByToken is not implemented in src/data/users.js",
    });
  }

  const user = Users.findByToken(token);

  if (!user) {
    return res.status(401).json({ error: "Invalid token" });
  }

  req.user = user;
  next();
}

/**
 * POST /api/auth/register
 */
router.post("/register", validateAuthBody, (req, res) => {
  const user = Users.register(req.body);
  return res.status(201).json({
    success: true,
    token: user.token,
  });
});

/**
 * POST /api/auth/login
 */
router.post("/login", validateAuthBody, (req, res) => {
  const user = Users.login(req.body);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  return res.json({
    success: true,
    token: user.token,
  });
});

// ✅ важливо: експортуємо router, і додаємо middleware як властивість
router.authRequired = authRequired;
module.exports = router;
