import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Self-contained SVG marker icon so Leaflet pins never break under Vite bundling or Vercel hosting.
const PIN_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="25" height="41" viewBox="0 0 25 41">
    <path d="M12.5 0C5.6 0 0 5.6 0 12.5C0 21.9 12.5 41 12.5 41S25 21.9 25 12.5C25 5.6 19.4 0 12.5 0Z" fill="#2563eb" stroke="#ffffff" stroke-width="2"/>
    <circle cx="12.5" cy="12.5" r="4.5" fill="#ffffff"/>
  </svg>`
)}`;

const DEFAULT_PIN_ICON = L.icon({
  iconUrl: PIN_SVG,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});

const DEFAULT_CENTER = [6.9271, 79.8612]; // Colombo, Sri Lanka

export default function LeafletMapPicker({
  value,
  onChange,
  interactive = true,
  defaultZoom = 8,
  height = 250
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter = value ? [value.lat, value.lng] : DEFAULT_CENTER;
    const initialZoom = value ? Math.max(defaultZoom, 11) : defaultZoom;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: true
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    if (interactive) {
      map.on('click', (e) => {
        const next = {
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6))
        };
        if (onChangeRef.current) {
          onChangeRef.current(next);
        }
        map.panTo([next.lat, next.lng], { animate: false });
      });
    }

    mapRef.current = map;

    // Ensure tiles size cleanly once mounted in layout
    const timer = setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
  }, [interactive, defaultZoom]);

  // Keep marker synchronized with `value`
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!value || !Number.isFinite(value.lat) || !Number.isFinite(value.lng)) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    const latLng = [value.lat, value.lng];
    if (!markerRef.current) {
      const marker = L.marker(latLng, {
        icon: DEFAULT_PIN_ICON,
        draggable: interactive
      }).addTo(map);

      if (interactive) {
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          if (onChangeRef.current) {
            onChangeRef.current({
              lat: Number(pos.lat.toFixed(6)),
              lng: Number(pos.lng.toFixed(6))
            });
          }
        });
      }
      markerRef.current = marker;
    } else {
      markerRef.current.setLatLng(latLng);
    }

    map.setView(latLng, map.getZoom(), { animate: false });
  }, [value?.lat, value?.lng, interactive]);

  return (
    <div
      ref={containerRef}
      className="map-box"
      style={{ height: `${height}px` }}
      aria-label="Service location map"
    />
  );
}
