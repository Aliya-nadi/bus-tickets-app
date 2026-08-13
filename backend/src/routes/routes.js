const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middlewares/auth');

router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, a.name AS agency_name FROM routes r 
       JOIN agencies a ON r.agency_id = a.id 
       WHERE r.agency_id = $1 ORDER BY r.origin`,
      [req.user.agency_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

module.exports = router;
