// src/data/users.js

// Статичні користувачі (імітація БД)
let users = [
  { id: 1, username: 'admin', email: 'admin@example.com', password: 'admin123', role: 'admin' },
  { id: 2, username: 'user1', email: 'user1@example.com', password: 'user123', role: 'user' },
  { id: 3, username: 'user2', email: 'user2@example.com', password: 'user123', role: 'user' }
];

let nextId = 4;

// "Фейкова" база токенів: token -> userId
const tokens = new Map();

/** Допоміжні */
function publicUser(u) {
  const { password, ...safe } = u;
  return safe;
}

/** CRUD / Auth helpers */
function getAll() {
  return users.map(publicUser);
}

function findById(id) {
  const u = users.find(x => x.id === Number(id));
  return u ? publicUser(u) : null;
}

function findByEmail(email) {
  return users.find(u => u.email === email);
}

function create({ username, email, password, role = 'user' }) {
  const newUser = { id: nextId++, username, email, password, role };
  users.push(newUser);
  return publicUser(newUser);
}

function validatePassword(user, password) {
  return user.password === password;
}

function issueToken(userId) {
  // простий токен (для навчального проєкту)
  const token = `token-${userId}-${Date.now()}`;
  tokens.set(token, userId);
  return token;
}

function verifyToken(token) {
  const userId = tokens.get(token);
  if (!userId) return null;
  return users.find(u => u.id === userId) || null;
}

module.exports = {
  getAll,
  findById,
  findByEmail,
  create,
  validatePassword,
  issueToken,
  verifyToken
};
