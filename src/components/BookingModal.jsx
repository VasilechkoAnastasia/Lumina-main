import React, { useState } from 'react';
import { X, Clock, Sparkles, ChevronRight, QrCode, CheckCircle2 } from 'lucide-react';
import { TIME_SLOTS, DURATION_OPTIONS } from '../data/venues';
import './BookingModal.css';

export default function BookingModal({ venue, onClose, onConfirm }) {
  const [step, setStep] = useState(1);
  const [time, setTime] = useState('14:00');
  const [duration, setDuration] = useState('2 години');
  const [payment, setPayment] = useState('online');
  const [confirmed, setConfirmed] = useState(null);

  const handleConfirm = () => {
    const result = onConfirm({ time, duration, payment });
    if (result) setConfirmed(result);
  };

  const handleClose = () => {
    setConfirmed(null);
    setStep(1);
    onClose();
  };

  return (
    <div className="Modal_overlay Modal_overlay_bottom">
      <div className="Booking_modal">
        <button onClick={handleClose} className="Modal_close">
          <X size={16} />
        </button>

        {!confirmed ? (
          <>
            <div className="Booking_modal_header">
              <span className="Booking_modal_step">
                КРОК {step} З 2: {step === 1 ? 'ЧАС БРОНЮВАННЯ' : 'СПОСІБ ОПЛАТИ'}
              </span>
              <h3 className="Booking_modal_title">{venue.name}</h3>
              <p className="Booking_modal_address">{venue.address}</p>
            </div>

            {step === 1 && (
              <div className="Booking_step">
                <div className="Booking_group">
                  <label className="Booking_group_label">
                    <Clock size={12} className="Icon_teal" /> Оберіть час початку:
                  </label>
                  <div className="Time_grid">
                    {TIME_SLOTS.map((t) => (
                      <button
                        key={t} type="button" onClick={() => setTime(t)}
                        className={`Time_btn ${time === t ? 'Time_btn_active' : ''}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="Booking_group">
                  <label className="Booking_group_label">
                    <Sparkles size={12} className="Icon_violet" /> Тривалість перебування:
                  </label>
                  <div className="Duration_grid">
                    {DURATION_OPTIONS.map((d) => (
                      <button
                        key={d} type="button" onClick={() => setDuration(d)}
                        className={`Duration_btn ${duration === d ? 'Duration_btn_active' : ''}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={() => setStep(2)} className="Booking_next_btn">
                  Перейти до оплати <ChevronRight size={16} />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="Booking_step">
                <div className="Booking_summary">
                  <span>Час візиту:</span>
                  <span className="Booking_summary_value">
                    Сьогодні о {time} ({duration})
                  </span>
                </div>

                <div className="Booking_group">
                  <label className="Booking_group_label">Спосіб оплати:</label>
                  <div className="Payment_grid">
                    <button
                      type="button" onClick={() => setPayment('online')}
                      className={`Payment_btn ${payment === 'online' ? 'Payment_btn_online_active' : ''}`}
                    >
                      Онлайн карткою
                    </button>
                    <button
                      type="button" onClick={() => setPayment('cash')}
                      className={`Payment_btn ${payment === 'cash' ? 'Payment_btn_cash_active' : ''}`}
                    >
                      Готівкою в закладі
                    </button>
                  </div>
                </div>

                <div className="Booking_actions">
                  <button type="button" onClick={() => setStep(1)} className="Booking_back_btn">
                    Назад
                  </button>
                  <button type="button" onClick={handleConfirm} className="Booking_confirm_btn">
                    <QrCode size={17} /> Підтвердити та отримати QR
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="Booking_success">
            <div className="Booking_success_icon">
              <CheckCircle2 size={26} />
            </div>

            <div>
              <h3 className="Booking_success_title">Бронь підтверджено!</h3>
              <p className="Booking_success_desc">Перепустку збережено у вкладці «Перепустки»</p>
            </div>

            <div className="Booking_success_qr">
              <QrCode size={135} className="Booking_success_qr_code" />
              <span className="Booking_success_qr_label">код: {confirmed.code}</span>
            </div>

            <button onClick={onClose} className="Booking_success_btn">
              Переглянути мої перепустки
            </button>
          </div>
        )}
      </div>
    </div>
  );
}