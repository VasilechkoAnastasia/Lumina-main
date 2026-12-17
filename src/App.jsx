import React, { useEffect, useState } from 'react';
import { Maximize2, Smartphone, Compass } from 'lucide-react';
import './App.css';

import { api } from './api';
import Notch from './components/Notch';
import Header from './components/Header';
import MapTab from './components/MapTab';
import PassesTab from './components/PassesTab';
import ProfileTab from './components/ProfileTab';
import OfflineTab from './components/OfflineTab';
import BookingModal from './components/BookingModal';
import BottomMenu from './components/BottomMenu';

const EMPTY_USER = {
  isLoggedIn: false,
  name: '',
  email: '',
  role: 'user',
  isPro: false,
  isVipBusiness: false,
  linkedCard: null,
  bookingsCountThisWeek: 0,
};

export default function App() {
  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('map');
  const [isOffline, setIsOffline] = useState(false);
  const [isMobileFrame, setIsMobileFrame] = useState(true);

  const [filters, setFilters] = useState({
    power: false, generator: false, water: false, seatsOnly: false, vip: false,
  });

  const [userState, setUserState] = useState(EMPTY_USER);
  const [userBookings, setUserBookings] = useState([]);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // ===== Initial load =====
  useEffect(() => {
    (async () => {
      try {
        const list = await api.getVenues();
        setVenues(list);

        if (api.getToken()) {
          try {
            const { user } = await api.me();
            setUserState({ ...user, isLoggedIn: true });
            const bookings = await api.getBookings();
            setUserBookings(bookings);
          } catch {
            api.setToken('');
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ===== Re-fetch on filters/search change =====
  useEffect(() => {
    if (loading) return;
    const t = setTimeout(async () => {
      try {
        const list = await api.getVenues({ ...filters, q: searchQuery });
        setVenues(list);
      } catch (e) {
        console.error(e);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [filters, searchQuery, loading]);

  const toggleFilter = (key) => setFilters((p) => ({ ...p, [key]: !p[key] }));

  const handleReset = async () => {
    setFilters({ power: false, generator: false, water: false, seatsOnly: false, vip: false });
    setSearchQuery('');
    const list = await api.getVenues();
    setVenues(list);
  };

  // ===== Auth submit (login / register) =====
  const handleAuthSubmit = async ({ mode, role, name, email, password }) => {
    try {
      const { token, user } = mode === 'login'
        ? await api.login({ email, password })
        : await api.register({ name: name || 'User', email, password, role });

      api.setToken(token); // <-- сохраняем токен в localStorage
      setUserState({ ...user, isLoggedIn: true });

      const bookings = await api.getBookings();
      setUserBookings(bookings);
      setActiveTab('profile');
    } catch (e) {
      alert('Помилка: ' + e.message);
    }
  };

  const handleLogout = () => {
    api.setToken('');
    setUserState(EMPTY_USER);
    setUserBookings([]);
    setActiveTab('map');
  };

  // ===== Booking flow =====
  const handleOpenBooking = () => {
    if (!userState.isLoggedIn) {
      alert('Спочатку увійдіть або зареєструйтесь у вкладці «Профіль»');
      setActiveTab('profile');
      return;
    }
    setIsBookingOpen(true);
  };

  const handleConfirmBooking = async ({ time, duration, payment }) => {
    if (!selectedVenue) return null;
    try {
      const booking = await api.createBooking({
        venueId: selectedVenue.id,
        time, duration, payment,
      });
      setUserBookings((prev) => [booking, ...prev]);
      setVenues((prev) =>
        prev.map((v) =>
          v.id === selectedVenue.id
            ? { ...v, availableSeats: Math.max(0, v.availableSeats - 1) }
            : v
        )
      );
      setUserState((prev) => ({
        ...prev,
        bookingsCountThisWeek: (prev.bookingsCountThisWeek || 0) + 1,
      }));
      return booking;
    } catch (e) {
      alert('Не вдалося забронювати: ' + e.message);
      return null;
    }
  };

  const handleCreateVenue = async (form) => {
    try {
      const created = await api.createVenue(form);
      setVenues((prev) => [created, ...prev]);
    } catch (e) {
      alert('Помилка створення: ' + e.message);
    }
  };

  // ===== Owner actions =====
  const handleTogglePower = async (id) => {
    const venue = venues.find((v) => v.id === id);
    if (!venue) return;
    try {
      const updated = await api.updateVenue(id, { hasPower: !venue.hasPower });
      setVenues((prev) => prev.map((v) => (v.id === id ? updated : v)));
    } catch (e) { console.error(e); }
  };

  const handleToggleWater = async (id) => {
    const venue = venues.find((v) => v.id === id);
    if (!venue) return;
    try {
      const updated = await api.updateVenue(id, { hasWater: !venue.hasWater });
      setVenues((prev) => prev.map((v) => (v.id === id ? updated : v)));
    } catch (e) { console.error(e); }
  };

  const handleAdjustSeats = async (id, delta) => {
    const venue = venues.find((v) => v.id === id);
    if (!venue) return;
    const next = Math.max(0, Math.min(venue.totalSeats, venue.availableSeats + delta));
    try {
      const updated = await api.updateVenue(id, { availableSeats: next });
      setVenues((prev) => prev.map((v) => (v.id === id ? updated : v)));
    } catch (e) { console.error(e); }
  };

  const handleActivatePro = async () => {
    try {
      await api.activatePro();
      setUserState((prev) => ({ ...prev, isPro: true }));
    } catch (e) { alert(e.message); }
  };

  const handleActivateVip = async () => {
    try {
      await api.activateVip();
      setUserState((prev) => ({ ...prev, isVipBusiness: true }));
      const list = await api.getVenues();
      setVenues(list);
    } catch (e) { alert(e.message); }
  };

  const handleUpdateUser = async (patch) => {
    if (patch.linkedCard) {
      try {
        const res = await api.linkCard(patch.linkedCard);
        setUserState((prev) => ({ ...prev, linkedCard: res.linkedCard }));
      } catch (e) { alert(e.message); }
      return;
    }
    if (patch.isPro) {
      await handleActivatePro();
      return;
    }
    setUserState((prev) => ({ ...prev, ...patch }));
  };

  if (loading) {
    return (
      <div className="App_wrapper">
        <div style={{ color: '#00F5D4', fontSize: 14 }}>Завантаження...</div>
      </div>
    );
  }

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
              venues={venues}
              selectedVenue={selectedVenue}
              onSelectVenue={setSelectedVenue}
              onBook={handleOpenBooking}
              onReset={handleReset}
              isOffline={isOffline}
            />
          )}

          {activeTab === 'bookings' && <PassesTab bookings={userBookings} />}

          {activeTab === 'profile' && (
            <ProfileTab
              userState={userState}
              venues={venues}
              onAuthSubmit={handleAuthSubmit}
              onUpdateUser={handleUpdateUser}
              onLogout={handleLogout}
              onTogglePower={handleTogglePower}
              onToggleWater={handleToggleWater}
              onAdjustSeats={handleAdjustSeats}
              onCreateVenue={handleCreateVenue}
              onVipActivate={handleActivateVip}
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