import React from 'react';
import { Navigation, Bookmark, User, WifiOff } from 'lucide-react';
import './BottomMenu.css';

export default function BottomMenu({ activeTab, onChange, bookingsCount }) {
  return (
    <nav className="Menu">
      <button
        onClick={() => onChange('map')}
        className={`Menu_btn ${activeTab === 'map' ? 'Menu_btn_active' : ''}`}
      >
        <Navigation size={18} />
        <span className="Menu_btn_label">Карта</span>
      </button>

      <button
        onClick={() => onChange('bookings')}
        className={`Menu_btn ${activeTab === 'bookings' ? 'Menu_btn_active' : ''}`}
      >
        <Bookmark size={18} />
        <span className="Menu_btn_label">Перепустки</span>
        {bookingsCount > 0 && <span className="Menu_btn_dot" />}
      </button>

      <button
        onClick={() => onChange('profile')}
        className={`Menu_btn ${activeTab === 'profile' ? 'Menu_btn_active' : ''}`}
      >
        <User size={18} />
        <span className="Menu_btn_label">Профіль</span>
      </button>

      <button
        onClick={() => onChange('offline')}
        className={`Menu_btn ${activeTab === 'offline' ? 'Menu_btn_active' : ''}`}
      >
        <WifiOff size={18} />
        <span className="Menu_btn_label">Офлайн</span>
      </button>
    </nav>
  );
}