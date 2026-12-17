import React, { useMemo, useRef } from 'react';
import { Navigation, RefreshCw } from 'lucide-react';
import MapView from './MapView';
import VenueSheet from './VenueSheet';
import './MapTab.css';

const ODESSA_CENTER = [46.4825, 30.7233];

function venuePos(v) {
  const lat = ODESSA_CENTER[0] + (50 - v.y) * 0.0002;
  const lng = ODESSA_CENTER[1] + (v.x - 50) * 0.0002;
  return [lat, lng];
}

export default function MapTab({
  venues,
  selectedVenue,
  onSelectVenue,
  onBook,
  onReset,
  isOffline,
}) {
  const mapRef = useRef(null);
  const userPos = ODESSA_CENTER;

  const venuesWithPos = useMemo(
    () => venues.map((v) => ({ ...v, pos: venuePos(v) })),
    [venues]
  );

  const selectedWithPos = selectedVenue
    ? { ...selectedVenue, pos: venuePos(selectedVenue) }
    : null;

  const handleLocate = () => {
    onSelectVenue(null);
    mapRef.current?.flyTo(ODESSA_CENTER, 15);
  };

  return (
    <div className="Map_container">
      <MapView
        ref={mapRef}
        center={ODESSA_CENTER}
        venues={venuesWithPos}
        selectedVenue={selectedWithPos}
        onSelectVenue={(v) => {
          const original = venues.find((x) => x.id === v.id);
          onSelectVenue(original || null);
        }}
        userPos={userPos}
        isOffline={isOffline}
      />

      <div className="Map_controls">
        <button
          onClick={handleLocate}
          className="Map_control_btn Map_control_btn_active"
          title="Моє місцезнаходження"
        >
          <Navigation size={17} />
        </button>
        <button
          onClick={onReset}
          className="Map_control_btn"
          title="Скинути фільтри та оновити"
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {selectedVenue && (
        <VenueSheet
          venue={selectedVenue}
          onClose={() => onSelectVenue(null)}
          onBook={onBook}
        />
      )}
    </div>
  );
}