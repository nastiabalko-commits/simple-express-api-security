// src/data/users.js
const crypto = require("crypto");

const users = [];

/**
 * Генерація простого токена
 */
function generateToken() {
  return crypto.randomBytes(24).toString("hex");
}

/**
 * Реєстрація користувача
 */
function register({ username, email, password }) {
  if (!username || !email || !password) {
    throw new Error("username, email and password are required");
  }

  const exists = users.find(
    (u) => u.email === email || u.username === username
  );

  if (exists) {
    return null;
  }

  const user = {
    id: crypto.randomUUID(),
    username,
    email,
    password, // ❗ для лабораторної ок, у реалі — хешують
    token: generateToken(),
  };

  users.push(user);
  return user;
}

/**
 * Логін
 */
function login({ email, password }) {
  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) return null;

  // новий токен при кожному логіні
  user.token = generateToken();
  return user;
}

/**
 * Пошук користувача по токену
 */
function findByToken(token) {
  return users.find((u) => u.token === token) || null;
}

module.exports = {
  register,
  login,
  findByToken,
};
