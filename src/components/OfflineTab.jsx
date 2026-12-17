import React from 'react';
import { WifiOff, Radio, Check } from 'lucide-react';
import './OfflineTab.css';

export default function OfflineTab() {
  return (
    <div className="Offline_page">
      <div className="Offline_header">
        <h2 className="Offline_title">
          <WifiOff className="Icon_amber" size={18} /> Офлайн Навігація
        </h2>
        <span className="Offline_cache">Кеш: 236 МБ</span>
      </div>

      <div className="Offline_card">
        <div className="Offline_card_top">
          <div className="Offline_card_icon">
            <Radio size={20} />
          </div>
          <div>
            <h4 className="Offline_card_title">Автономна маршрутизація</h4>
            <p className="Offline_card_desc">Побудова шляхів без мобільного інтернету</p>
          </div>
        </div>

        <div className="Offline_list">
          <div className="Offline_list_item">
            <span className="Offline_list_name">Центр Одеси (Векторний граф)</span>
            <span className="Offline_list_status">
              <Check size={12} /> Завантажено (84 МБ)
            </span>
          </div>
        </div>
      </div>

      <div className="Offline_card">
        <div className="Offline_card_top">
          <div className="Offline_card_icon">
            <Radio size={20} />
          </div>
          <div>
            <h4 className="Offline_card_title">Збережені маршрути</h4>
            <p className="Offline_card_desc">Доступні без інтернету</p>
          </div>
        </div>

        <div className="Offline_list">
          <div className="Offline_list_item">
            <span className="Offline_list_name">Дім → Lumina Cyber Lounge</span>
            <span className="Offline_list_status">
              <Check size={12} /> 1.2 км
            </span>
          </div>
          <div className="Offline_list_item">
            <span className="Offline_list_name">Офіс → Пункт Незламності</span>
            <span className="Offline_list_status">
              <Check size={12} /> 850 м
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}