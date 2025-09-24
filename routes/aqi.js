// routes/aqi.js
const express = require('express');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const OPENAQ_BASE = process.env.OPENAQ_BASE || 'https://api.openaq.org/v2';

router.get('/aqi', async (req, res) => {
  const city = req.query.city || 'Delhi';
  try {
    // fetch latest from OpenAQ
    const resp = await axios.get(`${OPENAQ_BASE}/latest`, {
      params: { city },
      timeout: 10000,
    });

    const results = resp.data.results || [];
    if (results.length === 0) throw new Error('No results');

    // take first location's PM2.5 if present
    const measurements = results[0].measurements || [];
    const pm25 = measurements.find(m => m.parameter === 'pm25') || measurements[0] || null;

    return res.json({
      source: 'openaq',
      city,
      location: results[0].location,
      pm25: pm25 ? pm25.value : null,
      unit: pm25 ? pm25.unit : null,
      raw: resp.data,
    });
  } catch (err) {
    // fallback to mock data if OpenAQ fails
    const file = path.join(__dirname, '..', 'mock-data', 'aqi.json');
    if (fs.existsSync(file)) {
      const data = JSON.parse(fs.readFileSync(file));
      return res.json({ source: 'mock', ...data });
    }
    return res.status(500).json({ error: 'AQI fetch failed', details: err.message });
  }
});

module.exports = router;
