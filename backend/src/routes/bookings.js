const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middlewares/auth');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');

// Créer une réservation
router.post('/', auth, async (req, res) => {
  const { trip_id, seat_id, passenger_name, passenger_id_number, payment_method } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const tripResult = await client.query('SELECT base_price FROM trips WHERE id = $1', [trip_id]);
    const price = tripResult.rows[0].base_price;

    const booking_ref = 'BK-' + uuidv4().slice(0, 8).toUpperCase();
    const bookingResult = await client.query(
      `INSERT INTO bookings (trip_id, user_id, total_amount, payment_method, booking_ref, payment_status)
       VALUES ($1, $2, $3, $4, $5, 'pending') RETURNING *`,
      [trip_id, req.user.id, price, payment_method, booking_ref]
    );
    const booking = bookingResult.rows[0];

    const qr_data = `TICKET-${booking_ref}-${passenger_name}`;
    const qr_code = await QRCode.toDataURL(qr_data);

    const ticketResult = await client.query(
      `INSERT INTO tickets (booking_id, seat_id, passenger_name, passenger_id_number, qr_code)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [booking.id, seat_id, passenger_name, passenger_id_number, qr_code]
    );

    await client.query('COMMIT');
    res.status(201).json({
      message: '✅ Réservation créée avec succès',
      booking,
      ticket: ticketResult.rows[0]
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: 'Erreur', error: err.message });
  } finally {
    client.release();
  }
});

// Mes réservations
router.get('/mes-reservations', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, t.departure_datetime, t.arrival_datetime, t.driver_name, t.class,
              r.origin, r.destination, r.distance_km, bu.plate_number,
              tk.id AS ticket_id, tk.qr_code, tk.status AS ticket_status, 
              tk.passenger_name, tk.passenger_id_number
       FROM bookings b
       JOIN trips t ON b.trip_id = t.id
       JOIN routes r ON t.route_id = r.id
       JOIN buses bu ON t.bus_id = bu.id
       JOIN tickets tk ON tk.booking_id = b.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

module.exports = router;
