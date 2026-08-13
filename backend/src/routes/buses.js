const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middlewares/auth');

// Lister tous les bus (pour la flotte)
router.get('/all', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, a.name AS agency_name FROM buses b 
       JOIN agencies a ON b.agency_id = a.id 
       WHERE b.agency_id = $1 ORDER BY b.plate_number`,
      [req.user.agency_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Lister bus disponibles
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM buses WHERE agency_id = $1 AND status = 'available' ORDER BY plate_number`,
      [req.user.agency_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Ajouter un bus
router.post('/', auth, async (req, res) => {
  const { plate_number, total_seats, status, class: busClass } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO buses (agency_id, plate_number, total_seats, status, class)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.agency_id, plate_number, total_seats, status || 'available', busClass || 'standard']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Modifier un bus
router.put('/:id', auth, async (req, res) => {
  const { status, plate_number, total_seats, class: busClass } = req.body;
  try {
    const result = await pool.query(
      `UPDATE buses SET 
        status = COALESCE($1, status),
        plate_number = COALESCE($2, plate_number),
        total_seats = COALESCE($3, total_seats),
        class = COALESCE($4, class)
       WHERE id = $5 AND agency_id = $6 RETURNING *`,
      [status, plate_number, total_seats, busClass, req.params.id, req.user.agency_id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Supprimer un bus
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM buses WHERE id = $1 AND agency_id = $2', [req.params.id, req.user.agency_id]);
    res.json({ message: '✅ Bus supprimé' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

module.exports = router;
