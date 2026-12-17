import React, { useState } from 'react';
import {
  User, Sparkles, CreditCard, PlusCircle, LogOut, CheckCircle2,
  Crown, Zap, Droplet
} from 'lucide-react';
import AuthModal from './AuthModal';
import AddVenueModal from './AddVenueModal';
import CardModal from './CardModal';
import './ProfileTab.css';

export default function ProfileTab({
  userState,
  onUpdateUser,
  onLogout,
  onTogglePower,
  onToggleWater,
  onAdjustSeats,
  onCreateVenue,
  onVipActivate,
  venues = [],
}) {
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [showAddVenue, setShowAddVenue] = useState(false);
  const [showCard, setShowCard] = useState(false);

  // Безопасное имя — если userState.name пустой, не крашимся
  const safeName = (userState?.name || 'U').substring(0, 2).toUpperCase();
  const safeNameFull = userState?.name || 'Користувач';
  const safeEmail = userState?.email || 'user@lumina.app';

  const openAuth = (mode) => {
    setAuthMode(mode);
    setShowAuth(true);
  };

  return (
    <div className="Profile_page">
      {!userState?.isLoggedIn ? (
        <div className="Auth_card">
          <div className="Auth_card_avatar">
            <div className="Auth_card_avatar_inner">
              <User size={28} />
            </div>
          </div>

          <div>
            <h2 className="Auth_card_title">Вхід та Реєстрація</h2>
            <p className="Auth_card_desc">
              Увійдіть як <span className="Auth_card_desc_teal">Звичайний користувач</span> для бронювань або як <span className="Auth_card_desc_amber">Власник закладу</span> для керування картою.
            </p>
          </div>

          <div className="Auth_card_buttons">
            <button onClick={() => openAuth('login')} className="Auth_btn_secondary">
              Увійти
            </button>
            <button onClick={() => openAuth('register')} className="Auth_btn_primary">
              Реєстрація
            </button>
          </div>
        </div>
      ) : (
        <div className="Profile_logged">
          <div className="Profile_header">
            <div className="Profile_header_left">
              <div className="Profile_avatar">{safeName}</div>
              <div>
                <div className="Profile_name_row">
                  <h3 className="Profile_name">{safeNameFull}</h3>
                  {userState.isPro && <span className="Profile_badge_pro">PRO</span>}
                  {userState.isVipBusiness && (
                    <span className="Profile_badge_vip">
                      <Crown size={9} /> VIP БІЗНЕС
                    </span>
                  )}
                </div>
                <span className="Profile_email">{safeEmail}</span>
              </div>
            </div>

            <button onClick={onLogout} className="Profile_logout_btn" title="Вийти">
              <LogOut size={16} />
            </button>
          </div>

          {userState.role === 'user' && (
            <div className="Profile_sections">
              <div className="Profile_card">
                <div className="Profile_card_top">
                  <h4 className="Profile_card_title">
                    <Sparkles size={14} className="Icon_teal" /> Тарифний план
                  </h4>
                  <span className="Profile_card_meta">
                    Використано: {userState.bookingsCountThisWeek || 0} / {userState.isPro ? '∞' : '3'} броней
                  </span>
                </div>

                {!userState.isPro ? (
                  <div className="Pro_offer">
                    <div className="Pro_offer_top">
                      <span className="Pro_offer_name">Lumina PRO Pass</span>
                      <span className="Pro_offer_price">149 ₴ / місяць</span>
                    </div>
                    <p className="Pro_offer_desc">
                      Безлімітні бронювання, пріоритет у черзі, офлайн-карти та сповіщення про увімкнення світла.
                    </p>
                    <button
                      onClick={() => onUpdateUser({ isPro: true })}
                      className="Pro_offer_btn"
                    >
                      Оформити Lumina PRO
                    </button>
                  </div>
                ) : (
                  <div className="Pro_active">
                    <span>Активна підписка Lumina PRO</span>
                    <CheckCircle2 size={16} />
                  </div>
                )}
              </div>

              <div className="Profile_card">
                <div className="Profile_card_top">
                  <h4 className="Profile_card_title">
                    <CreditCard size={14} className="Icon_violet" /> Платіжна картка
                  </h4>
                </div>

                {userState.linkedCard ? (
                  <div className="Card_linked">
                    <span className="Card_linked_num">{userState.linkedCard}</span>
                    <span className="Card_linked_status">Прив'язано</span>
                  </div>
                ) : (
                  <button onClick={() => setShowCard(true)} className="Card_add_btn">
                    <PlusCircle size={14} className="Icon_teal" /> Прив'язати картку
                  </button>
                )}
              </div>
            </div>
          )}

          {userState.role === 'owner' && (
            <div className="Profile_sections">
              <button onClick={() => setShowAddVenue(true)} className="Owner_add_btn">
                <PlusCircle size={16} /> Зареєструвати новий заклад
              </button>

              <div className="Owner_vip_card">
                <div className="Owner_vip_top">
                  <h4 className="Owner_vip_title">
                    <Crown size={15} /> Lumina VIP Business
                  </h4>
                  <span className="Owner_vip_tag">ПРОСУВАННЯ</span>
                </div>
                <p className="Owner_vip_desc">
                  Пріоритетне відображення вашого закладу на вершині пошуку та сяючий VIP-значок на карті для тисяч користувачів.
                </p>
                {!userState.isVipBusiness ? (
                  <button onClick={onVipActivate} className="Owner_vip_btn">
                    Оформити VIP Просування (499 ₴/міс)
                  </button>
                ) : (
                  <div className="Owner_vip_active">
                    <span>VIP статус закладу активовано</span>
                    <CheckCircle2 size={16} />
                  </div>
                )}
              </div>

              <div className="Owner_venues">
                <h4 className="Owner_venues_title">Ваші заклади на карті ({venues.length}):</h4>

                {venues.map((v) => (
                  <div key={v.id} className="Owner_venue_card">
                    <div className="Owner_venue_top">
                      <div>
                        <h5 className="Owner_venue_name">{v.name}</h5>
                        <p className="Owner_venue_address">{v.address}</p>
                      </div>
                      {v.isPromoted && <span className="Owner_venue_vip">VIP</span>}
                    </div>

                    <div className="Owner_venue_controls">
                      <button
                        onClick={() => onTogglePower(v.id)}
                        className={`Owner_control_btn ${v.hasPower ? 'Owner_control_btn_power_on' : 'Owner_control_btn_off'}`}
                      >
                        <Zap size={12} /> {v.hasPower ? 'Світло Є' : 'Немає'}
                      </button>
                      <button
                        onClick={() => onToggleWater(v.id)}
                        className={`Owner_control_btn ${v.hasWater ? 'Owner_control_btn_water_on' : 'Owner_control_btn_off'}`}
                      >
                        <Droplet size={12} /> {v.hasWater ? 'Вода Є' : 'Немає'}
                      </button>
                      <div className="Owner_seats">
                        <button onClick={() => onAdjustSeats(v.id, -1)} className="Owner_seats_btn">-</button>
                        <span className="Owner_seats_count">{v.availableSeats}</span>
                        <button onClick={() => onAdjustSeats(v.id, 1)} className="Owner_seats_btn">+</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showAuth && (
        <AuthModal
          mode={authMode}
          onClose={() => setShowAuth(false)}
          onSubmit={(data) => {
            const isOwner = data.role === 'owner';
            onUpdateUser({
              isLoggedIn: true,
              name: data.name || (isOwner ? 'Власник Закладу' : 'Олексій Коваленко'),
              email: data.email || 'user@lumina.app',
              role: data.role,
            });
            setShowAuth(false);
          }}
        />
      )}

      {showAddVenue && (
        <AddVenueModal
          onClose={() => setShowAddVenue(false)}
          onSubmit={(form) => {
            onCreateVenue(form);
            setShowAddVenue(false);
          }}
        />
      )}

      {showCard && (
        <CardModal
          onClose={() => setShowCard(false)}
          onSubmit={(card) => {
            const last4 = card.slice(-4) || '8842';
            onUpdateUser({ linkedCard: `**** ${last4}` });
            setShowCard(false);
          }}
        />
      )}
    </div>
  );
}