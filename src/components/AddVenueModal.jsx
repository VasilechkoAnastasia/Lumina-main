import React, { useState } from 'react';
import { X } from 'lucide-react';
import './AddVenueModal.css';

export default function AddVenueModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: '',
    category: "Кав'ярня / Коворкінг",
    address: '',
    powerSource: 'Дизель-генератор 50 кВт',
    hasPower: true,
    hasWater: true,
    hasStarlink: true,
    totalSeats: 20,
    pricePerSlot: '100 ₴ / год',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="Modal_overlay">
      <div className="Modal_box Modal_box_scroll">
        <button onClick={onClose} className="Modal_close"><X size={16} /></button>

        <h3 className="Modal_title">Реєстрація закладу</h3>

        <form onSubmit={handleSubmit} className="Modal_form">
          <div>
            <label className="Form_label">Назва закладу:</label>
            <input
              type="text" required placeholder="Наприклад: Cyber Cafe 24/7"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="Form_input"
            />
          </div>

          <div>
            <label className="Form_label">Адреса:</label>
            <input
              type="text" required placeholder="вул. Дерибасівська, 1"
              value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="Form_input"
            />
          </div>

          <div>
            <label className="Form_label">Кількість місць:</label>
            <input
              type="number" required placeholder="20"
              value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })}
              className="Form_input"
            />
          </div>

          <div className="Form_toggles">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, hasPower: !p.hasPower }))}
              className={`Form_toggle_btn ${form.hasPower ? 'Form_toggle_btn_power_on' : 'Form_toggle_btn_off'}`}
            >
              Світло {form.hasPower ? 'Є' : 'Ні'}
            </button>
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, hasWater: !p.hasWater }))}
              className={`Form_toggle_btn ${form.hasWater ? 'Form_toggle_btn_water_on' : 'Form_toggle_btn_off'}`}
            >
              Вода {form.hasWater ? 'Є' : 'Ні'}
            </button>
          </div>

          <button type="submit" className="Form_submit_btn Form_submit_btn_amber">
            Опублікувати на карті
          </button>
        </form>
      </div>
    </div>
  );
}