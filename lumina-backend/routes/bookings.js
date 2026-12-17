const express = require('express');
const db = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

// GET /api/bookings — мои бронирования
router.get('/', authRequired, (req, res) => {
  const rows = db.prepare(`
    SELECT b.*, v.name AS venue_name, v.address AS venue_address, v.power_source AS venue_power_source
    FROM bookings b
    JOIN venues v ON v.id = b.venue_id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `).all(req.user.id);

  res.json(rows.map(mapBooking));
});

// POST /api/bookings
router.post('/', authRequired, (req, res) => {
  const { venueId, time, duration, payment } = req.body || {};
  if (!venueId || !time || !duration) {
    return res.status(400).json({ error: 'venueId, time, duration required' });
  }

  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(Number(venueId));
  if (!venue) return res.status(404).json({ error: 'Venue not found' });
  if (venue.available_seats <= 0) return res.status(400).json({ error: 'No seats available' });

  // Лимит 3 бронирования в неделю для не-PRO
  const user = req.user;
  if (user.role === 'user' && !user.is_pro && user.bookings_this_week >= 3) {
    return res.status(429).json({
      error: 'Weekly booking limit reached. Upgrade to Lumina PRO.',
    });
  }

  const code = `${Math.floor(100 + Math.random() * 899)}-${Math.floor(100 + Math.random() * 899)}`;
  const paymentLabel =
    payment === 'online'
      ? `Онлайн (${user.linked_card || 'Apple Pay'})`
      : 'Готівкою в закладі';
  const qrData = `LUMINA-PASS-${venue.id}-${Date.now()}`;

  const tx = db.transaction(() => {
    db.prepare('UPDATE venues SET available_seats = available_seats - 1 WHERE id = ?').run(venue.id);

    const result = db.prepare(`
      INSERT INTO bookings (
        user_id, venue_id, code, date_label, time_slot, duration,
        seats, payment_method, payment_label, status, qr_data
      ) VALUES (?, ?, ?, 'Сьогодні', ?, ?, 1, ?, ?, 'Підтверджено', ?)
    `).run(user.id, venue.id, code, time, duration, payment || 'online', paymentLabel, qrData);

    db.prepare('UPDATE users SET bookings_this_week = bookings_this_week + 1 WHERE id = ?').run(user.id);

    return result.lastInsertRowid;
  });

  const id = tx();
  const row = db.prepare(`
    SELECT b.*, v.name AS venue_name, v.address AS venue_address, v.power_source AS venue_power_source
    FROM bookings b
    JOIN venues v ON v.id = b.venue_id
    WHERE b.id = ?
  `).get(id);

  res.json(mapBooking(row));
});

// POST /api/bookings/:id/cancel
router.post('/:id/cancel', authRequired, (req, res) => {
  const id = Number(req.params.id);
  const bk = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
  if (!bk) return res.status(404).json({ error: 'Booking not found' });
  if (bk.user_id !== req.user.id) return res.status(403).json({ error: 'Not your booking' });
  if (bk.status === 'Скасовано') return res.json(mapBooking(bk));

  const tx = db.transaction(() => {
    db.prepare("UPDATE bookings SET status = 'Скасовано' WHERE id = ?").run(id);
    db.prepare('UPDATE venues SET available_seats = available_seats + 1 WHERE id = ?').run(bk.venue_id);
  });
  tx();

  res.json({ success: true });
});

function mapBooking(b) {
  return {
    id: `LUM-${b.id}-Z`,
    dbId: b.id,
    venueName: b.venue_name,
    address: b.venue_address,
    date: b.date_label,
    time: `${b.time_slot} (${b.duration})`,
    seats: b.seats,
    payment: b.payment_label,
    status: b.status,
    qrData: b.qr_data,
    code: b.code,
    powerSource: b.venue_power_source || '',
  };
}

module.exports = router;