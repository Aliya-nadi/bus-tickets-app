const express = require('express');
const cors = require('cors');
require('dotenv').config();
require('./src/config/db');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/agencies', require('./src/routes/agencies'));
app.use('/api/trips', require('./src/routes/trips'));
app.use('/api/bookings', require('./src/routes/bookings'));
app.use('/api/tickets', require('./src/routes/tickets'));
app.use('/api/routes', require('./src/routes/routes'));
app.use('/api/buses', require('./src/routes/buses'));

app.get('/', (req, res) => {
  res.json({ message: '🚌 API Bus Tickets opérationnelle !' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});
