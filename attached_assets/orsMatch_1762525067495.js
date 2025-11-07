// routes/orsMatch.js
const express = require('express');
// Node 18+ hat global.fetch; für ältere Node-Versionen fallbacken wir auf node-fetch:
const fetchFn = global.fetch || ((...a) => import('node-fetch').then(({ default: f }) => f(...a)));
const router = express.Router();

const ORS_KEY = process.env.ORS_KEY;
if (!ORS_KEY) {
  console.error('Fehler: ORS_KEY fehlt in ENV (.env oder Prozess-ENV)!');
  // Wir werfen hier NICHT hart, damit der Server startet – die Route antwortet mit 500 statt zu crashen.
}

router.post('/api/ors/match', express.json(), async (req, res) => {
  try {
    if (!ORS_KEY) return res.status(500).json({ error: 'ORS_KEY nicht konfiguriert' });

    const { coordinates, timestamps } = req.body || {};
    if (!Array.isArray(coordinates) || coordinates.length < 2) {
      return res.status(400).json({ error: 'coordinates[] erforderlich (>=2 Punkte)' });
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

    const txt = await r.text(); // Fehlertexte 1:1 durchreichen
    res.status(r.status).type('application/json').send(txt);
  } catch (e) {
    console.error('ORS match proxy error:', e);
    res.status(502).json({ error: 'ORS Proxy failed' });
  }
});

module.exports = router;
