const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

// Inscription
router.post('/register', async (req, res) => {
  const { full_name, email, phone, password, role } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, full_name, email, role`,
      [full_name, email, phone, hash, role || 'traveler']
    );
    res.status(201).json({ message: '✅ Compte créé', user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Connexion
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0)
      return res.status(404).json({ message: 'Utilisateur introuvable' });

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ message: 'Mot de passe incorrect' });

    const token = jwt.sign(
      { id: user.id, role: user.role, agency_id: user.agency_id },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({ message: '✅ Connecté', token, user: { id: user.id, full_name: user.full_name, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

module.exports = router;
