// routes/waste.js
const express = require("express");
const axios = require("axios");
const router = express.Router();

// Delhi bounding box (SouthWest lat, lon, NorthEast lat, lon)
const DELHI_BBOX = [28.40, 76.80, 28.90, 77.40];

router.get("/", async (req, res) => {
  try {
    const query = `
      [out:json];
      node
        ["amenity"="waste_disposal"]
        (${DELHI_BBOX[0]},${DELHI_BBOX[1]},${DELHI_BBOX[2]},${DELHI_BBOX[3]});
      out;
    `;

    const response = await axios.post(
      "https://overpass-api.de/api/interpreter",
      query,
      { headers: { "Content-Type": "text/plain" } }
    );

    const nodes = response.data.elements.map((el) => ({
      id: el.id,
      lat: el.lat,
      lon: el.lon,
      tags: el.tags,
    }));

    res.json({ success: true, data: nodes });
  } catch (err) {
    console.error("Overpass API error:", err.message);
    res.status(500).json({ success: false, message: "Failed to fetch waste hotspots" });
  }
});

module.exports = router;
