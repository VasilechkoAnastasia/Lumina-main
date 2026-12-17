const express = require('express');
const db = require('../db');
const { authRequired, ownerRequired } = require('../middleware/auth');

const router = express.Router();

// GET /api/venues?power=1&water=1&generator=1&vip=1&seatsOnly=1&q=...
router.get('/', (req, res) => {
  const { power, water, generator, vip, seatsOnly, q } = req.query;
  const rows = db.prepare('SELECT * FROM venues ORDER BY is_promoted DESC, id ASC').all();

  const list = rows
    .map(mapVenue)
    .filter((v) => {
      if (power === '1' && !v.hasPower) return false;
      if (generator === '1' && !v.powerSource.toLowerCase().includes('генератор')) return false;
      if (water === '1' && !v.hasWater) return false;
      if (seatsOnly === '1' && v.availableSeats <= 0) return false;
      if (vip === '1' && !v.isPromoted) return false;
      if (q && q.trim() !== '') {
        const needle = q.toLowerCase();
        return (
          v.name.toLowerCase().includes(needle) ||
          v.category.toLowerCase().includes(needle) ||
          v.address.toLowerCase().includes(needle)
        );
      }
      return true;
    });

  res.json(list);
});

// POST /api/venues — создать (owner)
router.post('/', authRequired, ownerRequired, (req, res) => {
  const {
    name, category, address, powerSource, hasPower, hasWater, hasStarlink,
    totalSeats, pricePerSlot, coverUrl, description,
  } = req.body || {};
  if (!name || !category || !address) {
    return res.status(400).json({ error: 'name, category, address required' });
  }

  const x = 50 + Math.floor(Math.random() * 20 - 10);
  const y = 40 + Math.floor(Math.random() * 20 - 10);
  const seats = Number(totalSeats) || 20;

  const result = db.prepare(`
    INSERT INTO venues (
      owner_id, name, category, address, dist, x, y,
      has_power, power_source, has_water, has_starlink,
      internet_speed, available_seats, total_seats, price_per_slot,
      rating, reviews_count, is_promoted, cover_url, description, last_updated
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    req.user.id, name, category, address, '100 м', x, y,
    hasPower ? 1 : 0, powerSource || 'Дизель-генератор 50 кВт',
    hasWater ? 1 : 0, hasStarlink === false ? 0 : 1,
    '300 Мбіт/с', seats, seats, pricePerSlot || '100 ₴ / год',
    5.0, 0, 0,
    coverUrl || 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80',
    description || 'Офіційно зареєстрований партнерський заклад мережі Lumina.',
    'щойно'
  );

  const created = db.prepare('SELECT * FROM venues WHERE id = ?').get(result.lastInsertRowid);
  res.json(mapVenue(created));
});

// PATCH /api/venues/:id — обновить (owner)
router.patch('/:id', authRequired, ownerRequired, (req, res) => {
  const id = Number(req.params.id);
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(id);
  if (!venue) return res.status(404).json({ error: 'Venue not found' });

  // владелец может редактировать только свои заведения (кроме seed-заведений без owner_id)
  if (venue.owner_id && venue.owner_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your venue' });
  }

  const patch = req.body || {};
  const fields = [];
  const values = [];
  const map = {
    name: 'name',
    category: 'category',
    address: 'address',
    hasPower: 'has_power',
    powerSource: 'power_source',
    hasWater: 'has_water',
    hasStarlink: 'has_starlink',
    availableSeats: 'available_seats',
    totalSeats: 'total_seats',
    pricePerSlot: 'price_per_slot',
    isPromoted: 'is_promoted',
  };

  for (const [key, col] of Object.entries(map)) {
    if (key in patch) {
      fields.push(`${col} = ?`);
      const value = patch[key];
      values.push(typeof value === 'boolean' ? (value ? 1 : 0) : value);
    }
  }

  if (fields.length === 0) return res.json(mapVenue(venue));

  fields.push(`last_updated = ?`);
  values.push('щойно');

  values.push(id);
  db.prepare(`UPDATE venues SET ${fields.join(', ')} WHERE id = ?`).run(...values);

  const updated = db.prepare('SELECT * FROM venues WHERE id = ?').get(id);
  res.json(mapVenue(updated));
});

function mapVenue(v) {
  return {
    id: v.id,
    name: v.name,
    category: v.category,
    address: v.address,
    dist: v.dist,
    x: v.x,
    y: v.y,
    hasPower: !!v.has_power,
    powerSource: v.power_source,
    hasWater: !!v.has_water,
    hasStarlink: !!v.has_starlink,
    internetSpeed: v.internet_speed,
    availableSeats: v.available_seats,
    totalSeats: v.total_seats,
    pricePerSlot: v.price_per_slot,
    rating: v.rating,
    reviewsCount: v.reviews_count,
    isPromoted: !!v.is_promoted,
    coverUrl: v.cover_url,
    description: v.description,
    lastUpdated: v.last_updated,
  };
}

module.exports = router;