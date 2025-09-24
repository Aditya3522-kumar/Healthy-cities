// routes/greenery.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// Simple prototype endpoint: returns NDVI / green percent from mock file.
// In future: call Sentinel Hub or NASA APIs when a key is present.
router.get('/greenery', async (req, res) => {
  const file = path.join(__dirname, '..', 'mock-data', 'greenery.json');
  if (fs.existsSync(file)) {
    const data = JSON.parse(fs.readFileSync(file));
    return res.json({ source: 'mock', ...data });
  }
  return res.status(500).json({ error: 'Greenery data not available' });
});

module.exports = router;
