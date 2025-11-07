// routes/orsProxy.js
const express = require('express');
// Node 18+ hat global.fetch. Für ältere Node-Versionen fallback auf node-fetch:
const fetchFn = global.fetch || ((...a) => import('node-fetch').then(({ default: f }) => f(...a)));
const router = express.Router();

// Erwartet: ORS_KEY in ENV (z.B. aus .env via dotenv)
const ORS_KEY = process.env.ORS_KEY;

// POST /api/ors/match  ->  proxyt zu ORS Map Matching (driving-car)
router.post('/match', express.json(), async (req, res) => {
  try {
    if (!ORS_KEY) {
      return res.status(500).json({ error: 'ORS_KEY fehlt in ENV' });
    }

    const { coordinates, timestamps } = req.body || {};
    if (!Array.isArray(coordinates) || coordinates.length < 2) {
      return res.status(400).json({ error: 'coordinates[] erforderlich (>= 2 Punkte)' });
    }

    const body = { coordinates };
    if (Array.isArray(timestamps) && timestamps.length === coordinates.length) {
      body.timestamps = timestamps;
    }

    const r = await fetchFn('https://api.openrouteservice.org/v2/match/driving-car/geojson', {
      method: 'POST',
      headers: {
        'Authorization': ORS_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    // Antwort 1:1 durchreichen (inkl. Fehlertexte)
    const txt = await r.text();
    res.status(r.status).type('application/json').send(txt);
  } catch (err) {
    console.error('ORS match proxy error:', err);
    res.status(502).json({ error: 'ORS Proxy failed' });
  }
});

module.exports = router;
