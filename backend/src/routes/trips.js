const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middlewares/auth');

// Rechercher les voyages disponibles
router.get('/search', async (req, res) => {
  const { origin, destination, date } = req.query;
  try {
    const result = await pool.query(
      `SELECT t.*, r.origin, r.destination, r.distance_km,
              a.name AS agency_name, b.plate_number, b.class
       FROM trips t
       JOIN routes r ON t.route_id = r.id
       JOIN agencies a ON r.agency_id = a.id
       JOIN buses b ON t.bus_id = b.id
       WHERE unaccent(lower(r.origin)) ILIKE unaccent(lower($1))
         AND unaccent(lower(r.destination)) ILIKE unaccent(lower($2))
         AND DATE(t.departure_datetime) = $3
         AND t.status = 'scheduled'`,
      [`%${origin}%`, `%${destination}%`, date]
    );
    res.json(result.rows);
  } catch (err) {
    // Fallback sans unaccent
    try {
      const result2 = await pool.query(
        `SELECT t.*, r.origin, r.destination, r.distance_km,
                a.name AS agency_name, b.plate_number, b.class
         FROM trips t
         JOIN routes r ON t.route_id = r.id
         JOIN agencies a ON r.agency_id = a.id
         JOIN buses b ON t.bus_id = b.id
         WHERE r.origin ILIKE $1
           AND r.destination ILIKE $2
           AND DATE(t.departure_datetime) = $3
           AND t.status = 'scheduled'`,
        [`%${origin}%`, `%${destination}%`, date]
      );
      res.json(result2.rows);
    } catch(e) {
      res.status(500).json({ message: 'Erreur', error: e.message });
    }
  }
});

// Lister tous les voyages d'une agence
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, r.origin, r.destination, b.plate_number
       FROM trips t
       JOIN routes r ON t.route_id = r.id
       JOIN buses b ON t.bus_id = b.id
       WHERE r.agency_id = $1
       ORDER BY t.departure_datetime DESC`,
      [req.user.agency_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Créer un voyage
router.post('/', auth, async (req, res) => {
  const { route_id, bus_id, driver_name, departure_datetime, arrival_datetime, base_price } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO trips (route_id, bus_id, driver_name, departure_datetime, arrival_datetime, base_price)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [route_id, bus_id, driver_name, departure_datetime, arrival_datetime, base_price]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Modifier statut voyage
router.put('/:id', auth, async (req, res) => {
  const { status } = req.body;
  try {
    const result = await pool.query(
      `UPDATE trips SET status = $1 WHERE id = $2 RETURNING *`,
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

module.exports = router;

// Détail d'un voyage par ID
router.get('/detail/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, r.origin, r.destination, r.distance_km,
              a.name AS agency_name, b.plate_number, b.class
       FROM trips t
       JOIN routes r ON t.route_id = r.id
       JOIN agencies a ON r.agency_id = a.id
       JOIN buses b ON t.bus_id = b.id
       WHERE t.id = $1`,
      [req.params.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ message: 'Voyage introuvable' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Dupliquer un voyage pour le lendemain
router.post('/dupliquer/:id', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM trips WHERE id = $1', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ message: 'Voyage introuvable' });
    
    const trip = result.rows[0];
    const dep = new Date(trip.departure_datetime);
    const arr = trip.arrival_datetime ? new Date(trip.arrival_datetime) : null;
    
    dep.setDate(dep.getDate() + 1);
    if (arr) arr.setDate(arr.getDate() + 1);

    const newTrip = await pool.query(
      `INSERT INTO trips (route_id, bus_id, driver_name, departure_datetime, arrival_datetime, base_price, class)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [trip.route_id, trip.bus_id, trip.driver_name, dep, arr, trip.base_price, trip.class]
    );
    res.status(201).json({ message: '✅ Voyage dupliqué', trip: newTrip.rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

