// server.js – PandaMatix Pro (stabil für App + Dashboard)
require('dotenv').config();

const express     = require('express');
const http        = require('http');
const cors        = require('cors');
const bodyParser  = require('body-parser');
const helmet      = require('helmet');
const compression = require('compression');
const morgan      = require('morgan');
const sqlite3     = require('sqlite3');
const { open }    = require('sqlite');
const path        = require('path');
const { Server }  = require('socket.io');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: { origin: true, methods: ['GET','POST'] }
});

const PORT    = process.env.PORT || 3010;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'auftraege.db');

console.log("🚀 PandaMatix Disponenten Server startet...");
console.log(`📦 SQLite DB-Pfad: ${path.resolve(DB_PATH)}`);

// Security & Performance
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(morgan('tiny'));
app.use(cors({ origin: true, credentials: true }));

// Wichtig: beide Parser aktivieren (App kann urlencoded senden!)
app.use(bodyParser.json({ limit: '1mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '1mb' }));

// ====== ORS-Proxy ======
const orsProxy = require('./routes/orsProxy');
app.use('/api/ors', orsProxy);

// ====== SQLite init ======
let db;
(async () => {
  db = await open({ filename: DB_PATH, driver: sqlite3.Database });
  await db.exec('PRAGMA journal_mode = WAL;');
  await db.exec('PRAGMA foreign_keys = ON;');
  await db.exec('PRAGMA synchronous = NORMAL;');

  await db.exec(`
    CREATE TABLE IF NOT EXISTS auftraege (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      absender_name TEXT,
      absender_strasse TEXT,
      absender_ort_land TEXT,
      empfaenger_name TEXT,
      empfaenger_strasse TEXT,
      empfaenger_ort_land TEXT,
      art TEXT,
      status TEXT,
      fahrer_nummer TEXT,
      fahrzeug TEXT,
      notiz TEXT,
      abholtermin TEXT,
      liefertermin TEXT
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS packstuecke (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      auftrag_id INTEGER NOT NULL,
      laenge REAL,
      breite REAL,
      hoehe REAL,
      gewicht REAL,
      FOREIGN KEY (auftrag_id) REFERENCES auftraege(id) ON DELETE CASCADE
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS gps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fahrer_id TEXT,
      lat REAL,
      lng REAL,
      timestamp TEXT
    );
  `);

  await db.exec(`CREATE INDEX IF NOT EXISTS idx_pack_auftrag ON packstuecke(auftrag_id);`);
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_gps_fahrer_ts ON gps(fahrer_id, timestamp);`);
})();

// ====== socket.io (App kann sich Räume je Fahrer holen) ======
io.on('connection', (socket) => {
  socket.on('fahrer_login', (fahrer) => {
    if (!fahrer) return;
    socket.join(`fahrer_${fahrer}`);
  });
});
function notifyFahrer(fahrer_nummer, event, payload) {
  if (!fahrer_nummer) return;
  io.to(`fahrer_${fahrer_nummer}`).emit(event, payload);
}

// ====== kleine Utils ======
function toNumber(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v : null;
}
function toISO(ts) {
  if (ts == null) return null;
  if (typeof ts === 'number') {
    const d = new Date(ts);
    return isNaN(d) ? null : d.toISOString();
  }
  const d = new Date(String(ts));
  return isNaN(d) ? null : d.toISOString();
}

// ====== API ======
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Alle Aufträge (Dashboard)
app.get('/api/alle-auftraege', async (req, res) => {
  try {
    const result = await db.all('SELECT * FROM auftraege');
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Abrufen der Aufträge" });
  }
});

// Auftrag anlegen
app.post('/api/auftrag', async (req, res) => {
  try {
    const {
      absender_name, absender_strasse, absender_ort_land,
      empfaenger_name, empfaenger_strasse, empfaenger_ort_land,
      art, status, fahrer_nummer, fahrzeug, abholtermin, liefertermin, notiz
    } = req.body;

    const result = await db.run(`
      INSERT INTO auftraege (
        absender_name, absender_strasse, absender_ort_land,
        empfaenger_name, empfaenger_strasse, empfaenger_ort_land,
        art, status, fahrer_nummer, fahrzeug, notiz, abholtermin, liefertermin
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      absender_name, absender_strasse, absender_ort_land,
      empfaenger_name, empfaenger_strasse, empfaenger_ort_land,
      art, status, fahrer_nummer || null, fahrzeug || null, notiz || null,
      abholtermin || null, liefertermin || null
    ]);

    const auftragId = result.lastID;
    res.json({ ok: true, id: auftragId });
    console.log('AUFTRAG angelegt:', auftragId);

    if (fahrer_nummer) {
      notifyFahrer(fahrer_nummer, 'neuer_auftrag', {
        id: auftragId, absender_name, empfaenger_name, art, status, fahrer_nummer
      });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Anlegen des Auftrags" });
  }
});

// Auftrag ändern
app.post('/api/auftrag/update', async (req, res) => {
  try {
    const {
      id, absender_name, absender_strasse, absender_ort_land,
      empfaenger_name, empfaenger_strasse, empfaenger_ort_land,
      art, status, fahrer_nummer, fahrzeug, notiz, abholtermin, liefertermin
    } = req.body;

    await db.run(`
      UPDATE auftraege SET
        absender_name = ?, absender_strasse = ?, absender_ort_land = ?,
        empfaenger_name = ?, empfaenger_strasse = ?, empfaenger_ort_land = ?,
        art = ?, status = ?, fahrer_nummer = ?, fahrzeug = ?, notiz = ?, abholtermin = ?, liefertermin = ?
      WHERE id = ?
    `, [
      absender_name, absender_strasse, absender_ort_land,
      empfaenger_name, empfaenger_strasse, empfaenger_ort_land,
      art, status, fahrer_nummer || null, fahrzeug || null, notiz || null,
      abholtermin || null, liefertermin || null, id
    ]);

    res.json({ ok: true });
    console.log('AUFTRAG geändert:', id);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Ändern des Auftrags" });
  }
});

// Auftrag löschen
app.post('/api/auftrag/delete', async (req, res) => {
  try {
    const { id } = req.body;
    await db.run('DELETE FROM auftraege WHERE id = ?', [id]);
    res.json({ ok: true });
    console.log('AUFTRAG gelöscht:', id);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Löschen des Auftrags" });
  }
});

// Packstücke abrufen
app.get('/api/packstuecke/:auftrag_id', async (req, res) => {
  try {
    const auftrag_id = req.params.auftrag_id;
    const result = await db.all('SELECT * FROM packstuecke WHERE auftrag_id = ?', [auftrag_id]);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Laden der Packstücke" });
  }
});

// Packstücke anlegen
app.post('/api/packstuecke', async (req, res) => {
  try {
    const { auftrag_id, packstuecke } = req.body;
    if (!auftrag_id || !Array.isArray(packstuecke)) {
      return res.status(400).json({ error: "Ungültige Daten" });
    }
    const stmt = await db.prepare(
      `INSERT INTO packstuecke (auftrag_id, laenge, breite, hoehe, gewicht) VALUES (?, ?, ?, ?, ?)`
    );
    try {
      for (const p of packstuecke) {
        await stmt.run(auftrag_id, p.laenge, p.breite, p.hoehe, p.gewicht);
      }
    } finally {
      await stmt.finalize();
    }
    res.json({ ok: true });
    console.log('Packstücke für Auftrag:', auftrag_id);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Anlegen der Packstücke" });
  }
});

// Packstück ändern
app.post('/api/packstueck/update', async (req, res) => {
  try {
    const { id, laenge, breite, hoehe, gewicht } = req.body;
    await db.run(
      `UPDATE packstuecke SET laenge = ?, breite = ?, hoehe = ?, gewicht = ? WHERE id = ?`,
      [laenge, breite, hoehe, gewicht, id]
    );
    res.json({ ok: true });
    console.log('Packstück geändert:', id);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Ändern des Packstücks" });
  }
});

// Packstück löschen
app.post('/api/packstueck/delete', async (req, res) => {
  try {
    const { id } = req.body;
    await db.run('DELETE FROM packstuecke WHERE id = ?', [id]);
    res.json({ ok: true });
    console.log('Packstück gelöscht:', id);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Löschen des Packstücks" });
  }
});

// Fahrer-Aufträge (App)
app.get('/api/auftraege', async (req, res) => {
  try {
    const fahrer = req.query.fahrer;
    if (!fahrer) return res.json([]);
    const f = String(fahrer); // robust gegen Zahl/String
    const rows = await db.all('SELECT * FROM auftraege WHERE fahrer_nummer = ?', [f]);
    for (let a of rows) {
      const packstuecke = await db.all(
        'SELECT laenge, breite, hoehe, gewicht FROM packstuecke WHERE auftrag_id = ?',
        [a.id]
      );
      a.packstuecke_daten = packstuecke;
      a.packstuecke = packstuecke.length;
      a.gewicht = packstuecke.reduce((sum, p) => sum + (Number(p.gewicht) || 0), 0);
    }
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Laden der Fahrer-Aufträge" });
  }
});

// Status/Notiz (App)
app.post('/api/auftrag/status', async (req, res) => {
  try {
    const { auftrag_id, status, notiz } = req.body;
    await db.run(`UPDATE auftraege SET status = ?, notiz = ? WHERE id = ?`,
      [status, notiz || null, auftrag_id]);
    res.json({ ok: true });
    console.log('Status/Notiz geändert:', auftrag_id, status);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Ändern des Status" });
  }
});

// GPS speichern (App) – robust für String/Number & urlencoded
app.post('/api/gps', async (req, res) => {
  try {
    const { fahrer_id, lat, lng, timestamp } = req.body;

    const latN = toNumber(lat);
    const lngN = toNumber(lng);
    const tsISO = toISO(timestamp);

    if (!fahrer_id || latN == null || lngN == null || !tsISO) {
      return res.status(400).json({ error: "Ungültige GPS-Daten" });
    }

    await db.run(
      `INSERT INTO gps (fahrer_id, lat, lng, timestamp) VALUES (?, ?, ?, ?)`,
      [String(fahrer_id), latN, lngN, tsISO]
    );
    res.json({ ok: true });
  } catch (e) {
    console.error('GPS-Insert Fehler', e);
    res.status(500).json({ error: "Fehler beim Speichern der GPS-Position" });
  }
});

// GPS abfragen (Map)
app.get('/api/gps/alle', async (req, res) => {
  try {
    let { fahrer, von, bis } = req.query;
    let sql = `SELECT * FROM gps WHERE 1=1`;
    let params = [];
    if (fahrer) { sql += ` AND fahrer_id = ?`; params.push(String(fahrer)); }
    if (von)    { sql += ` AND timestamp >= ?`; params.push(von); }
    if (bis)    { sql += ` AND timestamp <= ?`; params.push(bis); }
    sql += ` ORDER BY timestamp ASC`;
    const rows = await db.all(sql, params);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Laden der GPS-Positionen" });
  }
});

// Start
server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 PandaMatix läuft auf http://localhost:${PORT}`);
});
