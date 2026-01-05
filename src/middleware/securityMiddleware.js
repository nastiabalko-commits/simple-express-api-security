// src/middleware/securityMiddleware.js

// 1) Захист від NoSQL Injection типу: {"$ne": ""} або {"$gt": 1}
function blockMongoOperators(obj) {
  if (!obj || typeof obj !== "object") return;

  for (const key of Object.keys(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      throw new Error("Suspicious keys are not allowed");
    }
    const val = obj[key];
    if (val && typeof val === "object") {
      blockMongoOperators(val);
    }
  }
}

// 2) Ліміт на розмір body (додатково до express.json limit)
function bodySizeGuard(maxChars = 20000) {
  return (req, res, next) => {
    try {
      const raw = req.body ? JSON.stringify(req.body) : "";
      if (raw.length > maxChars) {
        return res.status(413).json({ error: "Payload too large" });
      }
      next();
    } catch {
      return res.status(400).json({ error: "Invalid JSON payload" });
    }
  };
}

// 3) Блокування NoSQL інжект-ключів
function noSqlInjectionGuard(req, res, next) {
  try {
    if (req.body && typeof req.body === "object") blockMongoOperators(req.body);
    if (req.query && typeof req.query === "object") blockMongoOperators(req.query);
    next();
  } catch (e) {
    return res.status(400).json({ error: e.message || "Bad request" });
  }
}

// 4) Rate limit (дуже простий in-memory, для навчального проєкту)
const hits = new Map(); // key: ip, value: {count, resetAt}

function rateLimit({ windowMs = 60_000, max = 60 } = {}) {
  return (req, res, next) => {
    const ip = req.ip || req.connection?.remoteAddress || "unknown";
    const now = Date.now();

    const rec = hits.get(ip);
    if (!rec || now > rec.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }

    rec.count += 1;
    if (rec.count > max) {
      const retrySec = Math.ceil((rec.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(retrySec));
      return res.status(429).json({ error: "Too many requests. Try later." });
    }

    next();
  };
}

module.exports = { bodySizeGuard, noSqlInjectionGuard, rateLimit };
