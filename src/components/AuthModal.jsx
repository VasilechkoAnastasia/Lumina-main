import React, { useState } from 'react';
import { X } from 'lucide-react';
import './AuthModal.css';

export default function AuthModal({ mode, onClose, onSubmit }) {
  const [role, setRole] = useState('user');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ role, name, email, password });
  };

  return (
    <div className="Modal_overlay">
      <div className="Modal_box">
        <button onClick={onClose} className="Modal_close"><X size={16} /></button>

        <h3 className="Modal_title">
          {mode === 'login' ? 'Вхід в Lumina' : 'Створення Акаунту'}
        </h3>

        <form onSubmit={handleSubmit} className="Modal_form">
          <div>
            <label className="Form_label">Тип акаунту:</label>
            <div className="Role_switch">
              <button
                type="button" onClick={() => setRole('user')}
                className={`Role_switch_btn ${role === 'user' ? 'Role_switch_btn_user_active' : ''}`}
              >
                Користувач
              </button>
              <button
                type="button" onClick={() => setRole('owner')}
                className={`Role_switch_btn ${role === 'owner' ? 'Role_switch_btn_owner_active' : ''}`}
              >
                Власник
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="Form_label">Ім'я:</label>
              <input
                type="text" required placeholder="Ваше ім'я"
                value={name} onChange={(e) => setName(e.target.value)}
                className="Form_input"
              />
            </div>
          )}

          <div>
            <label className="Form_label">Email:</label>
            <input
              type="email" required placeholder="email@example.com"
              value={email} onChange={(e) => setEmail(e.target.value)}
              className="Form_input"
            />
          </div>

          <div>
            <label className="Form_label">Пароль:</label>
            <input
              type="password" required minLength={6} placeholder="Мінімум 6 символів"
              value={password} onChange={(e) => setPassword(e.target.value)}
              className="Form_input"
            />
          </div>

          <button type="submit" className="Form_submit_btn">
            {mode === 'login' ? 'Увійти' : 'Зареєструватися'}
          </button>
        </form>
      </div>
    </div>
  );
}