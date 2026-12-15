CREATE TABLE IF NOT EXISTS shoots (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name_uk TEXT NOT NULL,
  name_en TEXT NOT NULL,
  about_uk TEXT NOT NULL,
  about_en TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price > 0),
  minutes INTEGER NOT NULL CHECK (minutes > 0),
  frames INTEGER NOT NULL CHECK (frames > 0),
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,
  shoot_id INTEGER NOT NULL REFERENCES shoots(id),
  date TEXT NOT NULL,
  slot INTEGER NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  idea TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'shot', 'ready', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- One photographer, one shoot at a time. A cancelled booking frees the hour.
CREATE UNIQUE INDEX IF NOT EXISTS bookings_slot ON bookings (date, slot) WHERE status <> 'cancelled';

CREATE TABLE IF NOT EXISTS attempts (key TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS attempts_key ON attempts (key, at);

-- DEMO DATA: prices, lengths and numbers of frames are made up.
INSERT OR IGNORE INTO shoots (id, slug, name_uk, name_en, about_uk, about_en, price, minutes, frames) VALUES
  (1, 'portrait', 'Портрет', 'Portrait', 'Ви, світло й година розмови. Камера з’являється потім.', 'You, light and an hour of talk. The camera comes later.', 3800, 90, 12),
  (2, 'two', 'Двоє', 'Two', 'Прогулянка, весілля або звичайний вечір удома.', 'A walk, a wedding or a plain evening at home.', 5200, 120, 25),
  (3, 'move', 'Рух', 'Motion', 'Танець, спорт, сцена. Довга витримка або завмерла мить.', 'Dance, sport, stage. A long exposure or a frozen moment.', 4600, 120, 18),
  (4, 'thing', 'Речі', 'Things', 'Їжа, скло, предмети для меню чи крамниці.', 'Food, glass, objects for a menu or a shop.', 4200, 150, 15);
