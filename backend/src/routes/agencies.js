const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middlewares/auth');

// Lister toutes les agences
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM agencies ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Créer une agence
router.post('/', auth, async (req, res) => {
  const { name, phone, email, address } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO agencies (name, phone, email, address)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, phone, email, address]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

module.exports = router;
