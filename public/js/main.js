document.addEventListener('DOMContentLoaded', () => {
  const map = L.map('map').setView([28.67, 77.23], 11); // Delhi center
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OSM'
  }).addTo(map);

  const aqiEl = document.getElementById('aqi-value');
  const aqiDetails = document.getElementById('aqi-details');
  const greeneryEl = document.getElementById('greenery-value');
  const greeneryDetails = document.getElementById('greenery-details');
  const wasteList = document.getElementById('waste-list');
  let wasteMarkers = [];

  // Custom icon for waste hotspots
  const wasteIcon = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/5028/5028066.png', // trash bin icon
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -25]
  });

  // --- Update AQI + Greenery ---
  async function update() {
    try {
      const [aqiRes, greeneryRes] = await Promise.all([
        fetch('/api/aqi').then(r => r.json()).catch(() => ({ error: 'failed' })),
        fetch('/api/greenery').then(r => r.json()).catch(() => ({ error: 'failed' })),
      ]);

      // AQI handling
      if (!aqiRes.error && aqiRes.data) {
        const val = aqiRes.data.value;
        aqiEl.innerText = val ? `${val} µg/m³` : "N/A";
        aqiDetails.innerText = aqiRes.data.parameter || "PM2.5";
      } else {
        aqiEl.innerText = "N/A";
        aqiDetails.innerText = "Error fetching AQI";
      }

      // Greenery handling
      if (!greeneryRes.error && greeneryRes.data) {
        greeneryEl.innerText = greeneryRes.data.value || "N/A";
        greeneryDetails.innerText = greeneryRes.data.details || "";
      } else {
        greeneryEl.innerText = "N/A";
        greeneryDetails.innerText = "Error fetching greenery";
      }

    } catch (err) {
      console.error('update error', err);
    }
  }

  // --- Waste Hotspots from backend ---
  async function loadWasteHotspots() {
    try {
      // Clear old markers
      wasteMarkers.forEach(m => map.removeLayer(m));
      wasteMarkers = [];
      while (wasteList.firstChild) wasteList.removeChild(wasteList.firstChild);

      const response = await fetch("/api/waste");
      const data = await response.json();

      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        data.data.forEach((spot) => {
          const marker = L.marker([spot.lat, spot.lon], { icon: wasteIcon })
            .addTo(map)
            .bindPopup(`<b>Waste Disposal Site</b><br>ID: ${spot.id}<br>${spot.lat.toFixed(4)}, ${spot.lon.toFixed(4)}`);
          wasteMarkers.push(marker);

          // Add to side list
          const li = document.createElement('li');
          li.className = 'list-group-item';
          li.innerText = `Waste site • ${spot.lat.toFixed(4)}, ${spot.lon.toFixed(4)}`;
          wasteList.appendChild(li);

          // Sidebar click → zoom to marker
          li.addEventListener("click", () => {
            map.setView([spot.lat, spot.lon], 16);
            marker.openPopup();
          });
        });
      } else {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        li.innerText = 'No waste hotspots found';
        wasteList.appendChild(li);
      }
    } catch (err) {
      console.error("Error loading waste hotspots:", err);
    }
  }

  // Refresh button
  document.getElementById('refreshBtn').addEventListener('click', () => {
    update();
    loadWasteHotspots();
  });

  // Initial load
  update();
  loadWasteHotspots();
});
