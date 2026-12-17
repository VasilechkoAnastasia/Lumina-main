import React from 'react';
import { WifiOff, Radio } from 'lucide-react';
import './Notch.css';

export default function Notch({ isOffline }) {
  return (
    <div className="Notch_bar">
      <span className="Notch_time">09:41</span>
      <div className="Notch_island">
        <div className="Notch_island_left">
          <span className="Notch_dot" />
          <span className="Notch_label">LUMINA</span>
        </div>
        <div className="Notch_camera" />
      </div>
      <div className="Notch_status">
        {isOffline ? (
          <span className="Notch_status_offline">
            <WifiOff size={11} /> GPS
          </span>
        ) : (
          <span className="Notch_status_online">
            <Radio size={11} className="Icon_pulse" /> 5G
          </span>
        )}
      </div>
    </div>
  );
}