import React, { useState } from 'react';
import { X } from 'lucide-react';
import './CardModal.css';

export default function CardModal({ onClose, onSubmit }) {
  const [card, setCard] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(card);
  };

  return (
    <div className="Modal_overlay">
      <div className="Modal_box">
        <button onClick={onClose} className="Modal_close"><X size={16} /></button>

        <h3 className="Modal_title">Прив'язка картки</h3>

        <form onSubmit={handleSubmit} className="Modal_form">
          <div>
            <label className="Form_label">Номер картки:</label>
            <input
              type="text" required placeholder="4441 •••• •••• 4821"
              maxLength={19}
              value={card} onChange={(e) => setCard(e.target.value)}
              className="Form_input Form_input_mono"
            />
          </div>

          <button type="submit" className="Form_submit_btn">
            Зберегти картку
          </button>
        </form>
      </div>
    </div>
  );
}