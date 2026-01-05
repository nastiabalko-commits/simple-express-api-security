// src/middleware/xssFilter.js

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Рекурсивно проходить req.body і екранує всі рядки
function sanitizeObject(value) {
  if (value === null || value === undefined) return value;

  if (typeof value === "string") return escapeHtml(value);

  if (Array.isArray(value)) return value.map(sanitizeObject);

  if (typeof value === "object") {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      clean[k] = sanitizeObject(v);
    }
    return clean;
  }

  return value;
}

function xssFilter(req, res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeObject(req.body);
  }
  next();
}

module.exports = { xssFilter };
