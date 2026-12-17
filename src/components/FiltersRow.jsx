import React, { useRef } from 'react';
import { Zap, Cpu, Droplet, Users, Sparkles } from 'lucide-react';
import './FiltersRow.css';

export default function FiltersRow({ filters, onToggle }) {
  const rowRef = useRef(null);
  const drag = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  const onMouseDown = (e) => {
    const el = rowRef.current;
    if (!el) return;
    drag.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onMouseMove = (e) => {
    const el = rowRef.current;
    if (!el || !drag.current.isDown) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - drag.current.startX) * 1.5;
    if (Math.abs(walk) > 3) drag.current.moved = true;
    el.scrollLeft = drag.current.scrollLeft - walk;
  };

  const onMouseUp = () => { drag.current.isDown = false; };

  const onClickCapture = (e) => {
    if (drag.current.moved) {
      e.stopPropagation();
      e.preventDefault();
      drag.current.moved = false;
    }
  };

  return (
    <div
      className="Filters_row"
      ref={rowRef}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onClickCapture={onClickCapture}
    >
      <button
        onClick={() => onToggle('power')}
        className={`Filter_btn ${filters.power ? 'Filter_btn_power_active' : 'Filter_btn_power'}`}
      >
        <Zap size={13} className={filters.power ? "Icon_dark" : "Icon_teal"} />
        Світло
      </button>

      <button
        onClick={() => onToggle('generator')}
        className={`Filter_btn ${filters.generator ? 'Filter_btn_generator_active' : 'Filter_btn_generator'}`}
      >
        <Cpu size={13} className={filters.generator ? "Icon_dark" : "Icon_amber"} />
        Генератор
      </button>

      <button
        onClick={() => onToggle('water')}
        className={`Filter_btn ${filters.water ? 'Filter_btn_water_active' : 'Filter_btn_water'}`}
      >
        <Droplet size={13} className={filters.water ? "Icon_white" : "Icon_violet"} />
        Вода
      </button>

      <button
        onClick={() => onToggle('seatsOnly')}
        className={`Filter_btn ${filters.seatsOnly ? 'Filter_btn_seats_active' : 'Filter_btn_seats'}`}
      >
        <Users size={13} className={filters.seatsOnly ? "Icon_dark" : "Icon_pink"} />
        Є місця
      </button>

      <button
        onClick={() => onToggle('vip')}
        className={`Filter_btn ${filters.vip ? 'Filter_btn_vip_active' : 'Filter_btn_vip'}`}
      >
        <Sparkles size={13} />
        ТОП Місця
      </button>
    </div>
  );
}