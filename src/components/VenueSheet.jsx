import React from 'react';
import { X, MapPin, Zap, Droplet, QrCode } from 'lucide-react';
import './VenueSheet.css';

export default function VenueSheet({ venue, onClose, onBook }) {
  const canBook = venue.availableSeats > 0;
  return (
    <div className="Venue_sheet">
      <div className="Venue_sheet_handle" />

      <div className="Venue_card">
        <img src={venue.coverUrl} alt={venue.name} className="Venue_card_img" />
        <div className="Venue_card_overlay" />
        <button onClick={onClose} className="Venue_card_close">
          <X size={14} />
        </button>
        <div className="Venue_card_info">
          <span className="Venue_card_category">
            {venue.category} • {venue.dist}
          </span>
          <h2 className="Venue_card_name">{venue.name}</h2>
          <p className="Venue_card_address">
            <MapPin size={11} className="Icon_violet" /> {venue.address}
          </p>
        </div>
      </div>

      <div className="Status_row">
        <div className={`Status_box ${venue.hasPower ? 'Status_box_power_yes' : 'Status_box_no'}`}>
          <span className="Status_box_label">
            <Zap size={14} /> Світло
          </span>
          <span>{venue.hasPower ? 'Є' : 'НЕМАЄ'}</span>
        </div>
        <div className={`Status_box ${venue.hasWater ? 'Status_box_water_yes' : 'Status_box_no'}`}>
          <span className="Status_box_label">
            <Droplet size={14} /> Вода
          </span>
          <span>{venue.hasWater ? 'Є' : 'НЕМАЄ'}</span>
        </div>
      </div>

      <div className="Info_row">
        <span>{venue.powerSource}</span>
        <span className="Info_row_seats">
          Вільно: {venue.availableSeats} / {venue.totalSeats}
        </span>
      </div>

      <div className="Booking_row">
        <div className="Booking_row_price">
          <span className="Booking_row_price_label">Вартість:</span>
          <span className="Booking_row_price_value">{venue.pricePerSlot}</span>
        </div>
        <button
          disabled={!canBook}
          onClick={onBook}
          className={`Booking_btn ${canBook ? 'Booking_btn_active' : 'Booking_btn_disabled'}`}
        >
          <QrCode size={16} />
          {canBook ? 'Забронювати місце' : 'Зайнято'}
        </button>
      </div>
    </div>
  );
}