import React from 'react';
import { Bookmark, CheckCircle2, Clock, QrCode } from 'lucide-react';
import './PassesTab.css';

export default function PassesTab({ bookings }) {
  return (
    <div className="Passes_page">
      <div className="Passes_header">
        <h2 className="Passes_title">
          <Bookmark className="Icon_teal" size={18} /> Мої QR-Перепустки
        </h2>
        <span className="Passes_count">{bookings.length} Активно</span>
      </div>

      {bookings.map((bk) => (
        <div key={bk.id} className="Pass_card">
          <div className="Pass_card_stripe" />

          <div className="Pass_card_top">
            <div>
              <span className="Pass_card_id">{bk.id}</span>
              <h3 className="Pass_card_name">{bk.venueName}</h3>
              <p className="Pass_card_address">{bk.address}</p>
            </div>
            <span className="Pass_card_status">
              <CheckCircle2 size={12} /> {bk.status}
            </span>
          </div>

          <div className="Pass_card_body">
            <div className="Pass_card_details">
              <div className="Pass_card_time">
                <Clock size={13} className="Icon_amber" /> {bk.date}, {bk.time}
              </div>
              <div className="Pass_card_payment">
                Оплата: <span className="Pass_card_payment_value">{bk.payment}</span>
              </div>
              <div className="Pass_card_power">
                Живлення: <span className="Pass_card_power_value">{bk.powerSource}</span>
              </div>
            </div>

            <div className="Pass_qr">
              <QrCode size={52} className="Pass_qr_code" />
              <span className="Pass_qr_label">{bk.code}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}