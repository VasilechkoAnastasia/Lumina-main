import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Zap, Cpu, Sparkles } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapView.css';

const CARTO_KEY = import.meta.env.VITE_CARTO_KEY;
const CARTO_DARK_URL = `https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=${CARTO_KEY}`;
const OSM_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

function addOsmDark(map) {
  return L.tileLayer(OSM_URL, {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
    className: 'dark-tiles',
  }).addTo(map);
}

function addBaseLayer(map) {
  if (!CARTO_KEY) {
    addOsmDark(map);
    return;
  }
  const carto = L.tileLayer(CARTO_DARK_URL, {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap &copy; CARTO',
  }).addTo(map);
  let errors = 0;
  carto.on('tileerror', () => {
    errors += 1;
    if (errors === 4) {
      map.removeLayer(carto);
      addOsmDark(map);
    }
  });
}

// ====== HTML пинов — твой оригинальный дизайн, иконки lucide-react ======
function pinHTML(venue, isSelected) {
  const hasSeats = venue.availableSeats > 0;
  const zapIcon = renderToStaticMarkup(
    <Zap size={9} className={venue.hasPower ? 'Icon_teal_fill' : 'Icon_gray'} />
  );
  const mainIcon = renderToStaticMarkup(
    venue.isPromoted
      ? <Sparkles size={15} className={isSelected ? 'Icon_dark' : 'Icon_yellow'} />
      : <Cpu size={14} />
  );

  return `
    <div class="Map_pin_wrap">
      <div class="Map_pin_badge ${venue.hasPower ? 'Map_pin_badge_power' : 'Map_pin_badge_nopower'}">
        ${zapIcon}
        <span class="${hasSeats ? 'Map_pin_seats' : 'Map_pin_seats_full'}">
          ${hasSeats ? venue.availableSeats + ' місць' : 'Зайнято'}
        </span>
      </div>
      <div class="Map_pin_marker ${
        isSelected
          ? 'Map_pin_marker_selected'
          : venue.hasPower
            ? 'Map_pin_marker_power'
            : 'Map_pin_marker_nopower'
      }">
        <div class="Map_pin_marker_inner">${mainIcon}</div>
      </div>
      ${venue.isPromoted && !isSelected ? '<div class="Map_pin_vip">VIP</div>' : ''}
    </div>`;
}

const makePinIcon = (venue, isSelected) =>
  L.divIcon({
    className: 'lumina-pin',
    html: pinHTML(venue, isSelected),
    iconSize: [100, 88],
    iconAnchor: [50, 78],
  });

const userIcon = L.divIcon({
  className: 'lumina-user',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  html: `
    <div class="User_location">
      <div class="User_location_ring"></div>
      <div class="User_location_core">
        <div class="User_location_dot"></div>
      </div>
    </div>`,
});

const MapView = forwardRef(function MapView(
  { center, venues, selectedVenue, onSelectVenue, userPos, isOffline },
  ref
) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const userMarkerRef = useRef(null);
  const outerCircleRef = useRef(null);
  const innerCircleRef = useRef(null);
  const routeRef = useRef(null);
  const onSelectRef = useRef(onSelectVenue);
  const [error, setError] = useState(null);

  onSelectRef.current = onSelectVenue;

  useImperativeHandle(ref, () => ({
    flyTo: (pos, zoom = 15) => mapRef.current?.flyTo(pos, zoom, { duration: 0.9 }),
    getCenter: () => {
      const c = mapRef.current?.getCenter();
      return c ? { lat: c.lat, lng: c.lng } : null;
    },
  }));

  useEffect(() => {
    let map;
    try {
      map = L.map(containerRef.current, {
        center,
        zoom: 15,
        maxZoom: 19,
        zoomControl: false,
      });
    } catch (e) {
      console.error('Leaflet init error:', e);
      setError(String(e?.message || e));
      return;
    }

    mapRef.current = map;
    addBaseLayer(map);

    outerCircleRef.current = L.circle(userPos, {
    radius: 400,
    color: '#00F5D4',
    weight: 2,
    opacity: 0.9,
    dashArray: '6 8',
    fillColor: '#00F5D4',
    fillOpacity: 0.12,
    className: 'user-radius-outer',
    interactive: false,
    }).addTo(map);

    innerCircleRef.current = L.circle(userPos, {
      radius: 150,
      stroke: false,
      fillColor: '#A855F7',
      fillOpacity: 0.12,
      interactive: false,
    }).addTo(map);

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      markersRef.current = [];
      userMarkerRef.current = null;
      outerCircleRef.current = null;
      innerCircleRef.current = null;
      routeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Пины заведений — Leaflet сам двигает их при перетаскивании/зуме
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => map.removeLayer(m));
    markersRef.current = venues.map((venue) => {
      const isSelected = selectedVenue?.id === venue.id;
      const marker = L.marker(venue.pos, {
        icon: makePinIcon(venue, isSelected),
        zIndexOffset: isSelected ? 1000 : 0,
        keyboard: false,
      }).addTo(map);
      marker.on('click', () => onSelectRef.current?.(venue));
      return marker;
    });
  }, [venues, selectedVenue?.id]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker(userPos, {
        icon: userIcon,
        interactive: false,
        keyboard: false,
        zIndexOffset: 500,
      }).addTo(map);
    } else {
      userMarkerRef.current.setLatLng(userPos);
    }

    outerCircleRef.current?.setLatLng(userPos);
    innerCircleRef.current?.setLatLng(userPos);
  }, [userPos]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeRef.current) {
      map.removeLayer(routeRef.current);
      routeRef.current = null;
    }
    if (isOffline && selectedVenue) {
      routeRef.current = L.polyline([userPos, selectedVenue.pos], {
        color: '#FBBF24',
        weight: 4,
        dashArray: '8 4',
        interactive: false,
      }).addTo(map);
    }
  }, [isOffline, selectedVenue, userPos]);

  return (
    <div className="Leaflet_wrap">
      <div ref={containerRef} className="Leaflet_container" />
      {error && <div className="Leaflet_error">Помилка карти: {error}</div>}
    </div>
  );
});

export default MapView;