const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const db = new Database(path.join(dataDir, 'lumina.db'));
db.pragma('journal_mode = WAL');

// ===== Таблицы =====
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    is_pro INTEGER NOT NULL DEFAULT 0,
    is_vip_business INTEGER NOT NULL DEFAULT 0,
    linked_card TEXT,
    bookings_this_week INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS venues (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    address TEXT NOT NULL,
    dist TEXT DEFAULT '100 м',
    x INTEGER DEFAULT 50,
    y INTEGER DEFAULT 40,
    has_power INTEGER NOT NULL DEFAULT 1,
    power_source TEXT DEFAULT 'Дизель-генератор',
    has_water INTEGER NOT NULL DEFAULT 1,
    has_starlink INTEGER NOT NULL DEFAULT 1,
    internet_speed TEXT DEFAULT '300 Мбіт/с',
    available_seats INTEGER NOT NULL DEFAULT 20,
    total_seats INTEGER NOT NULL DEFAULT 20,
    price_per_slot TEXT DEFAULT '100 ₴ / год',
    rating REAL DEFAULT 5.0,
    reviews_count INTEGER DEFAULT 0,
    is_promoted INTEGER NOT NULL DEFAULT 0,
    cover_url TEXT DEFAULT '',
    description TEXT DEFAULT '',
    last_updated TEXT NOT NULL DEFAULT 'щойно',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (owner_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    venue_id INTEGER NOT NULL,
    code TEXT NOT NULL,
    date_label TEXT NOT NULL DEFAULT 'Сьогодні',
    time_slot TEXT NOT NULL,
    duration TEXT NOT NULL,
    seats INTEGER NOT NULL DEFAULT 1,
    payment_method TEXT NOT NULL DEFAULT 'online',
    payment_label TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Підтверджено',
    qr_data TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (venue_id) REFERENCES venues(id)
  );
`);

// ===== Seed начальных заведений (если пусто) =====
const count = db.prepare('SELECT COUNT(*) AS c FROM venues').get().c;
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO venues (name, category, address, dist, x, y, has_power, power_source,
      has_water, has_starlink, internet_speed, available_seats, total_seats,
      price_per_slot, rating, reviews_count, is_promoted, cover_url, description, last_updated)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seed = [
    ["Lumina Cyber Lounge", "Преміум Коворкінг", "вул. Катерининська, 12", "250 м", 48, 36,
      1, "Дизель-генератор 120 кВт", 1, 1, "480 Мбіт/с", 8, 30, "120 ₴ / год",
      4.96, 420, 1, "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
      "Атмосферний хаб з автономним еко-живленням, скайп-кабінами та безперебійним водопостачанням.",
      "щойно"],
    ["Кав'ярня 'Ember Glow'", "Спешелті Кава & Енергія", "вул. Дерибасівська, 8", "380 м", 28, 52,
      1, "EcoFlow Pro Max x3", 1, 1, "240 Мбіт/с", 3, 16, "50 ₴ в депозит",
      4.89, 215, 0, "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
      "Затишний кофе-бар з теплой атмосферой свечения, резервним живленням та гарячою кухнею.",
      "2 хв тому"],
    ["Grand Aurora Bistro", "Лаунж & Робочий Простір", "Приморський бульвар, 1", "700 м", 72, 62,
      1, "Міська центральна лінія", 1, 1, "350 Мбіт/с", 14, 50, "Депозит 200 ₴",
      4.93, 610, 1, "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
      "Повна автономія в самому серці міста: власний потужний генератор та опреснювач воды.",
      "щойно"],
    ["Mystic Loft 404", "Креативний Хаб", "вул. Пушкінська, 34", "1.1 км", 20, 26,
      0, "Знеструмлено (Зарядка до 17:00)", 1, 0, "—", 0, 22, "Безкоштовно",
      4.41, 88, 0, "https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=600&q=80",
      "Тимчасово функціонує як станція зарядки ґаджетів від портативних акумуляторів.",
      "15 хв тому"],
    ["Пункт Незламності 'Firefly'", "Громадський Еко-Хаб", "Соборна площа, 3", "550 м", 62, 28,
      1, "Промисловий Генератор 250 кВт", 1, 1, "500 Мбіт/с", 32, 120, "Безкоштовно",
      4.98, 1040, 0, "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=600&q=80",
      "Безкоштовні робочі місця, гарячий чай, Starlink та дитяча зона.",
      "щойно"]
  ];

  const insertMany = db.transaction((rows) => {
    for (const r of rows) insert.run(...r);
  });
  insertMany(seed);
  console.log('✅ Seeded initial venues');
}

module.exports = db;