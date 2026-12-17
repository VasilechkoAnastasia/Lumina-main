import React from 'react';
import { Sparkles, Wifi, WifiOff, Search, X } from 'lucide-react';
import FiltersRow from './FiltersRow';
import './Header.css';

export default function Header({
  isOffline, onToggleOffline, searchQuery, onSearchChange, filters, onToggleFilter,
}) {
  return (
    <header className="Header">
      <div className="Header_top">
        <div className="Header_brand_wrap">
          <div className="Header_avatar">
            <div className="Header_avatar_inner">LM</div>
          </div>
          <div>
            <h1 className="Header_title">LUMINA MAP</h1>
            <span className="Header_subtitle">
              <Sparkles size={10} className="Icon_amber" /> Одеса • Мережа активна
            </span>
          </div>
        </div>

        <button
          onClick={onToggleOffline}
          className={`Header_net_btn ${isOffline ? 'Header_net_btn_offline' : 'Header_net_btn_online'}`}
        >
          {isOffline ? <WifiOff size={11} /> : <Wifi size={11} className="Icon_teal" />}
          <span>{isOffline ? 'Офлайн' : 'Онлайн'}</span>
        </button>
      </div>

      <div className="Search_box">
        <Search className="Search_icon" size={14} />
        <input
          type="text"
          placeholder="Пошук місць, коворкінгів, генераторів..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="Search_input"
        />
        {searchQuery && (
          <button onClick={() => onSearchChange('')} className="Search_clear_btn">
            <X size={14} />
          </button>
        )}
      </div>

      <FiltersRow filters={filters} onToggle={onToggleFilter} />
    </header>
  );
}