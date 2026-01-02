// src/data/products.js

let products = [
  {
    id: 1,
    name: 'Latte',
    description: 'Coffee with milk',
    price: 65,
    category: 'coffee',
    inStock: true,
    quantity: 10,
    createdAt: new Date('2025-01-01').toISOString(),
    createdBy: 1
  },
  {
    id: 2,
    name: 'Espresso',
    description: 'Strong coffee',
    price: 50,
    category: 'coffee',
    inStock: true,
    quantity: 20,
    createdAt: new Date('2025-01-02').toISOString(),
    createdBy: 1
  },
  {
    id: 3,
    name: 'Cappuccino',
    description: 'Coffee with foam',
    price: 70,
    category: 'coffee',
    inStock: true,
    quantity: 15,
    createdAt: new Date('2025-01-03').toISOString(),
    createdBy: 1
  },
  {
    id: 4,
    name: 'Cheesecake',
    description: 'Dessert',
    price: 90,
    category: 'dessert',
    inStock: true,
    quantity: 7,
    createdAt: new Date('2025-01-04').toISOString(),
    createdBy: 1
  }
];

let nextId = 5;

// filters: category, inStock, search
function applyFilters(list, { category, inStock, search }) {
  let result = [...list];

  if (category) {
    result = result.filter(p => p.category === category);
  }

  if (inStock !== undefined) {
    const flag = String(inStock) === 'true';
    result = result.filter(p => p.inStock === flag);
  }

  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }

  return result;
}

// sort: price_asc / price_desc / newest / oldest
function applySort(list, sort) {
  const result = [...list];

  switch (sort) {
    case 'price_asc':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'oldest':
      result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      break;
    default:
      break;
  }

  return result;
}

// pagination: page, limit
function applyPagination(list, page = 1, limit = 10) {
  const p = Math.max(1, Number(page) || 1);
  const l = Math.max(1, Number(limit) || 10);

  const total = list.length;
  const totalPages = Math.ceil(total / l) || 1;
  const start = (p - 1) * l;
  const data = list.slice(start, start + l);

  return { data, page: p, limit: l, total, totalPages };
}

// GET all (with filters + sort + pagination)
function getAll(query = {}) {
  const filtered = applyFilters(products, query);
  const sorted = applySort(filtered, query.sort);
  const paged = applyPagination(sorted, query.page, query.limit);

  return {
    success: true,
    count: paged.data.length,
    total: paged.total,
    page: paged.page,
    totalPages: paged.totalPages,
    data: paged.data
  };
}

function findById(id) {
  return products.find(p => p.id === Number(id)) || null;
}

function create(payload, user) {
  const item = {
    id: nextId++,
    name: payload.name,
    description: payload.description || '',
    price: Number(payload.price),
    category: payload.category,
    inStock: payload.inStock !== undefined ? Boolean(payload.inStock) : true,
    quantity: payload.quantity !== undefined ? Number(payload.quantity) : 0,
    createdAt: new Date().toISOString(),
    createdBy: user.id
  };

  products.push(item);
  return item;
}

function update(id, patch) {
  const item = findById(id);
  if (!item) return null;

  if (patch.name !== undefined) item.name = patch.name;
  if (patch.description !== undefined) item.description = patch.description;
  if (patch.price !== undefined) item.price = Number(patch.price);
  if (patch.category !== undefined) item.category = patch.category;
  if (patch.inStock !== undefined) item.inStock = Boolean(patch.inStock);
  if (patch.quantity !== undefined) item.quantity = Number(patch.quantity);

  return item;
}

function remove(id) {
  const idx = products.findIndex(p => p.id === Number(id));
  if (idx === -1) return false;
  products.splice(idx, 1);
  return true;
}

function getByUser(userId) {
  return products.filter(p => p.createdBy === Number(userId));
}

module.exports = { getAll, findById, create, update, remove, getByUser };
