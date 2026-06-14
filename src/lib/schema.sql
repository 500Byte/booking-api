CREATE TABLE IF NOT EXISTS users (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT UNIQUE NOT NULL,
  plan       TEXT NOT NULL DEFAULT 'standard' CHECK(plan IN ('standard','premium')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS services (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  price            REAL NOT NULL DEFAULT 0,
  non_refundable   INTEGER NOT NULL DEFAULT 0 CHECK(non_refundable IN (0,1))
);

CREATE TABLE IF NOT EXISTS professionals (
  id   TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bookings (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL REFERENCES users(id),
  service_id      TEXT NOT NULL REFERENCES services(id),
  professional_id TEXT NOT NULL REFERENCES professionals(id),
  starts_at       TEXT NOT NULL,
  ends_at         TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','cancelled')),
  price_paid      REAL NOT NULL,
  refund_amount   REAL DEFAULT NULL,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  cancelled_at    TEXT DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_professional_id ON bookings(professional_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_starts_at ON bookings(starts_at);
