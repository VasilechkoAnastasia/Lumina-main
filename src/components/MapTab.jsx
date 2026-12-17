import React from 'react';
import { Zap, Cpu, Sparkles, Navigation, RefreshCw } from 'lucide-react';
import VenueSheet from './VenueSheet';
import './MapTab.css';

export default function MapTab({
  venues, selectedVenue, onSelectVenue, onBook, onReset, isOffline,
}) {
  return (
    <div className="Map_container">
      <div className="Map_background">
        <div className="Firefly Firefly_1" />
        <div className="Firefly Firefly_2" />
        <div className="Firefly Firefly_3" />
        <div className="Firefly Firefly_4" />
        <div className="Firefly Firefly_5" />

        <svg className="Map_svg">
          <defs>
            <linearGradient id="riverGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00F5D4" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
            <linearGradient id="radarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00F5D4" stopOpacity="1" />
              <stop offset="100%" stopColor="#00F5D4" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path d="M -50 180 Q 140 260 220 420 T 480 750" stroke="#1E2E48" strokeWidth="36" fill="none" />
          <path
            d="M -50 180 Q 140 260 220 420 T 480 750"
            stroke="url(#riverGlow)"
            strokeWidth="12"
            fill="none"
            opacity="0.75"
            className="Map_river_glow"
          />
          <path d="M 0 540 Q 220 320 440 380" stroke="#141F32" strokeWidth="20" fill="none" />
          <path
            d="M 0 540 Q 220 320 440 380"
            stroke="#C084FC"
            strokeWidth="2"
            strokeDasharray="6 8"
            fill="none"
            opacity="0.6"
            className="Map_route_glow"
          />
          <g className="Map_radar">
            <line x1="50%" y1="45%" x2="50%" y2="5%" stroke="url(#radarGrad)" strokeWidth="2" opacity="0.4" />
            <circle cx="50%" cy="45%" r="140" stroke="#00F5D4" strokeWidth="1" strokeDasharray="4 6" opacity="0.15" fill="none" />
          </g>
          {isOffline && (
            <path
              d="M 210 435 L 195 240 L 90 220"
              stroke="#FBBF24"
              strokeWidth="4"
              strokeDasharray="8 4"
              fill="none"
              className="Map_offline_route"
            />
          )}
        </svg>

        <div className="User_location">
          <div className="User_location_ring" />
          <div className="User_location_core">
            <div className="User_location_dot" />
          </div>
        </div>

        {venues.map((venue) => {
          const isSelected = selectedVenue?.id === venue.id;
          const hasSeats = venue.availableSeats > 0;

          return (
            <div
              key={venue.id}
              onClick={() => onSelectVenue(venue)}
              style={{ top: `${venue.y}%`, left: `${venue.x}%` }}
              className={`Map_pin ${isSelected ? 'Map_pin_selected' : ''}`}
            >
              <div className="Map_pin_wrap">
                <div className={`Map_pin_badge ${venue.hasPower ? 'Map_pin_badge_power' : 'Map_pin_badge_nopower'}`}>
                  <Zap size={9} className={venue.hasPower ? "Icon_teal_fill" : "Icon_gray"} />
                  <span className={hasSeats ? "Map_pin_seats" : "Map_pin_seats_full"}>
                    {hasSeats ? `${venue.availableSeats} місць` : 'Зайнято'}
                  </span>
                </div>

                <div className={`Map_pin_marker ${
                  isSelected
                    ? 'Map_pin_marker_selected'
                    : venue.hasPower
                      ? 'Map_pin_marker_power'
                      : 'Map_pin_marker_nopower'
                }`}>
                  <div className="Map_pin_marker_inner">
                    {venue.isPromoted ? (
                      <Sparkles size={15} className={isSelected ? "Icon_dark" : "Icon_yellow"} />
                    ) : (
                      <Cpu size={14} />
                    )}
                  </div>
                </div>

                {venue.isPromoted && !isSelected && (
                  <div className="Map_pin_vip">VIP</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="Map_controls">
        <button
          onClick={() => onSelectVenue(venues[0])}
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