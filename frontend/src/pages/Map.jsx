import React, { useEffect, useRef, useState } from 'react';

const API_BASE = 'http://127.0.0.1:8003';

const MapPage = () => {
  const mapRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Wait for Leaflet to load from CDN
    const waitForLeaflet = () => {
      if (window.L) {
        initMap();
      } else {
        setTimeout(waitForLeaflet, 100);
      }
    };
    waitForLeaflet();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const initMap = async () => {
    const L = window.L;
    // Default center - Bihar approx
    const center = [25.6, 85.1];
    mapRef.current = L.map('map', { zoomControl: true }).setView(center, 7);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(mapRef.current);

    // Fetch project points
    try {
      const res = await fetch(`${API_BASE}/api/village/projects`);
      const projs = await res.json();
      let added = 0;
      projs.forEach(p => {
        if (p.lat && p.lon) {
          const m = L.marker([p.lat, p.lon]).addTo(mapRef.current);
          m.bindPopup(`<strong>${p.title}</strong><br/>Status: ${p.status}<br/>Budget: ${p.budget || '—'}`);
          added += 1;
        }
      });
      if (added > 0) {
        setLoaded(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-black mb-4">Map Integration</h1>
        <p className="text-slate-500 mb-6">Interactive map showing project locations (requires projects with `lat` and `lon`).</p>
      </div>
      <div id="map" style={{ height: '70vh', width: '100%' }} />
    </div>
  );
};

export default MapPage;
