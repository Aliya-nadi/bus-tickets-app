const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middlewares/auth');

// Valider un ticket (scan embarquement)
router.post('/valider', auth, async (req, res) => {
  const { qr_code } = req.body;
  try {
    const result = await pool.query(
      `SELECT tk.*, b.booking_ref, b.trip_id, tk.passenger_name
       FROM tickets tk
       JOIN bookings b ON tk.booking_id = b.id
       WHERE tk.qr_code = $1`,
      [qr_code]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ message: '❌ Ticket introuvable' });

    const ticket = result.rows[0];
    if (ticket.status === 'boarded')
      return res.status(400).json({ message: '⚠️ Ticket déjà utilisé' });

    await pool.query('UPDATE tickets SET status = $1 WHERE id = $2', ['boarded', ticket.id]);
    res.json({ message: '✅ Embarquement validé', passenger: ticket.passenger_name });
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Annuler un ticket
router.put('/:id/annuler', auth, async (req, res) => {
  try {
    await pool.query(
      `UPDATE tickets SET status = 'cancelled' WHERE id = $1`,
      [req.params.id]
    );
    res.json({ message: '✅ Ticket annulé' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

module.exports = router;
