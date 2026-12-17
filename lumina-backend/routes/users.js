const express = require('express');
const db = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

// POST /api/users/me/pro
router.post('/me/pro', authRequired, (req, res) => {
  db.prepare('UPDATE users SET is_pro = 1 WHERE id = ?').run(req.user.id);
  res.json({ success: true });
});

// POST /api/users/me/vip
router.post('/me/vip', authRequired, (req, res) => {
  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Owner only' });
  db.prepare('UPDATE users SET is_vip_business = 1 WHERE id = ?').run(req.user.id);
  // все заведения владельца — promoted
  db.prepare('UPDATE venues SET is_promoted = 1 WHERE owner_id = ?').run(req.user.id);
  res.json({ success: true });
});

// POST /api/users/me/card
router.post('/me/card', authRequired, (req, res) => {
  const { card } = req.body || {};
  const last4 = String(card || '').replace(/\D/g, '').slice(-4) || '8842';
  db.prepare('UPDATE users SET linked_card = ? WHERE id = ?').run(`**** ${last4}`, req.user.id);
  res.json({ success: true, linkedCard: `**** ${last4}` });
});

module.exports = router;