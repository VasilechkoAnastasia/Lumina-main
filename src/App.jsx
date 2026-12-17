import React, { useState } from 'react';
import { Maximize2, Smartphone, Compass } from 'lucide-react';
import './App.css';

import { INITIAL_VENUES, INITIAL_BOOKINGS } from './data/venues';
import Notch from './components/Notch';
import Header from './components/Header';
import MapTab from './components/MapTab';
import PassesTab from './components/PassesTab';
import ProfileTab from './components/ProfileTab';
import OfflineTab from './components/OfflineTab';
import BookingModal from './components/BookingModal';
import BottomMenu from './components/BottomMenu';

export default function App() {
  const [venues, setVenues] = useState(INITIAL_VENUES);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('map');
  const [isOffline, setIsOffline] = useState(false);
  const [isMobileFrame, setIsMobileFrame] = useState(true);

  const [filters, setFilters] = useState({
    power: false,
    generator: false,
    water: false,
    seatsOnly: false,
    vip: false,
  });

  const [userState, setUserState] = useState({
    isLoggedIn: false,
    name: '',
    email: '',
    role: 'user',
    isPro: false,
    isVipBusiness: false,
    linkedCard: null,
    bookingsCountThisWeek: 1,
  });

  const [userBookings, setUserBookings] = useState(INITIAL_BOOKINGS);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const toggleFilter = (key) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredVenues = venues.filter((v) => {
    if (filters.power && !v.hasPower) return false;
    if (filters.generator && !v.powerSource.toLowerCase().includes('генератор')) return false;
    if (filters.water && !v.hasWater) return false;
    if (filters.seatsOnly && v.availableSeats <= 0) return false;
    if (filters.vip && !v.isPromoted) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        v.name.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.address.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleReset = () => {
    setVenues(INITIAL_VENUES);
    setFilters({ power: false, generator: false, water: false, seatsOnly: false, vip: false });
    setSearchQuery('');
  };

  const handleConfirmBooking = ({ time, duration, payment }) => {
    if (!selectedVenue) return null;

    if (userState.role === 'user' && !userState.isPro && userState.bookingsCountThisWeek >= 3) {
      alert("Ви досягли ліміту 3 безкоштовних бронювань на тиждень! Оформіть Lumina PRO у профілі для безлімітного доступу.");
      return null;
    }

    const code = `${Math.floor(100 + Math.random() * 899)}-${Math.floor(100 + Math.random() * 899)}`;
    const newBooking = {
      id: `LUM-${Math.floor(1000 + Math.random() * 9000)}-Z`,
      venueName: selectedVenue.name,
      address: selectedVenue.address,
      date: 'Сьогодні',
      time: `${time} (${duration})`,
      seats: 1,
      payment:
        payment === 'online'
          ? `Онлайн (${userState.linkedCard || 'Apple Pay'})`
          : 'Готівкою в закладі',
      qrData: `LUMINA-PASS-${selectedVenue.id}-${Date.now()}`,
      status: 'Підтверджено',
      hasPower: selectedVenue.hasPower,
      powerSource: selectedVenue.powerSource,
      code,
    };

    setVenues((prev) =>
      prev.map((v) =>
        v.id === selectedVenue.id
          ? { ...v, availableSeats: Math.max(0, v.availableSeats - 1) }
          : v
      )
    );

    setUserBookings((prev) => [newBooking, ...prev]);
    setUserState((prev) => ({ ...prev, bookingsCountThisWeek: prev.bookingsCountThisWeek + 1 }));

    return newBooking;
  };

  const handleCreateVenue = (form) => {
    const created = {
      id: Date.now(),
      name: form.name || 'Новий Заклад Lumina',
      category: form.category,
      address: form.address || 'вул. Центральна, 1',
      dist: '100 м',
      x: 50 + Math.floor(Math.random() * 20 - 10),
      y: 40 + Math.floor(Math.random() * 20 - 10),
      hasPower: form.hasPower,
      powerSource: form.powerSource,
      hasWater: form.hasWater,
      hasStarlink: form.hasStarlink,
      internetSpeed: '300 Мбіт/с',
      availableSeats: Number(form.totalSeats),
      totalSeats: Number(form.totalSeats),
      pricePerSlot: form.pricePerSlot,
      rating: 5.0,
      reviewsCount: 1,
      isPromoted: userState.isVipBusiness,
      coverUrl: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80',
      description: 'Офіційно зареєстрований партнерський заклад мережі Lumina.',
      lastUpdated: 'щойно',
    };
    setVenues((prev) => [created, ...prev]);
  };

  return (
    <div className="App_wrapper">
      {/* Top Desktop Bar */}
      <div className="Top_bar">
        <span className="Top_bar_brand">
          <span className="Pulse_dot_wrap">
            <span className="Pulse_dot_ring" />
            <span className="Pulse_dot_core" />
          </span>
          <span className="Top_bar_brand_text">Lumina Engine v3.0</span>
        </span>

        <div className="Top_bar_divider" />

        <button
          onClick={() => setIsMobileFrame(!isMobileFrame)}
          className="Top_bar_toggle_btn"
        >
          {isMobileFrame ? <Maximize2 size={13} /> : <Smartphone size={13} />}
          {isMobileFrame ? 'Повноекранний режим' : 'Вид Смартфона'}
        </button>
      </div>

      {/* MAIN FRAME */}
      <div className={`Main_frame ${isMobileFrame ? 'Main_frame_mobile' : 'Main_frame_desktop'}`}>
        {isMobileFrame && <Notch isOffline={isOffline} />}

        <Header
          isOffline={isOffline}
          onToggleOffline={() => setIsOffline(!isOffline)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filters={filters}
          onToggleFilter={toggleFilter}
        />

        {isOffline && (
          <div className="Offline_banner">
            <span className="Offline_banner_text">
              <Compass size={14} className="Icon_spin" /> Офлайн HUD маршрутів • Кеш векторів збережено
            </span>
            <span className="Offline_banner_tag">АКТИВНО</span>
          </div>
        )}

        <div className="Main_content">
          {activeTab === 'map' && (
            <MapTab
              venues={filteredVenues}
              selectedVenue={selectedVenue}
              onSelectVenue={setSelectedVenue}
              onBook={() => setIsBookingOpen(true)}
              onReset={handleReset}
              isOffline={isOffline}
            />
          )}

          {activeTab === 'bookings' && <PassesTab bookings={userBookings} />}

          {activeTab === 'profile' && (
            <ProfileTab
              userState={userState}
              venues={venues}
              onUpdateUser={(patch) => setUserState((prev) => ({ ...prev, ...patch }))}
              onLogout={() => setUserState((prev) => ({ ...prev, isLoggedIn: false }))}
              onTogglePower={(id) =>
                setVenues((prev) =>
                  prev.map((v) =>
                    v.id === id
                      ? {
                          ...v,
                          hasPower: !v.hasPower,
                          powerSource: !v.hasPower ? 'Генератор (УВІМК)' : 'Знеструмлено',
                          lastUpdated: 'щойно',
                        }
                      : v
                  )
                )
              }
              onToggleWater={(id) =>
                setVenues((prev) =>
                  prev.map((v) =>
                    v.id === id ? { ...v, hasWater: !v.hasWater, lastUpdated: 'щойно' } : v
                  )
                )
              }
              onAdjustSeats={(id, delta) =>
                setVenues((prev) =>
                  prev.map((v) =>
                    v.id === id
                      ? {
                          ...v,
                          availableSeats: Math.max(0, Math.min(v.totalSeats, v.availableSeats + delta)),
                          lastUpdated: 'щойно',
                        }
                      : v
                  )
                )
              }
              onCreateVenue={handleCreateVenue}
              onVipActivate={() => {
                setUserState((prev) => ({ ...prev, isVipBusiness: true }));
                setVenues((prev) => prev.map((v) => ({ ...v, isPromoted: true })));
              }}
            />
          )}

          {activeTab === 'offline' && <OfflineTab />}
        </div>

        {isBookingOpen && selectedVenue && (
          <BookingModal
            venue={selectedVenue}
            onClose={() => {
              setIsBookingOpen(false);
              setSelectedVenue(null);
              setActiveTab('bookings');
            }}
            onConfirm={handleConfirmBooking}
          />
        )}

        <BottomMenu
          activeTab={activeTab}
          onChange={setActiveTab}
          bookingsCount={userBookings.length}
        />

        {isMobileFrame && (
          <div className="Home_indicator_wrap">
            <div className="Home_indicator" />
          </div>
        )}
      </div>
    </div>
  );
}