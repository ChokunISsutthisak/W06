-- ตารางบันทึกคำร้องขอใช้ห้อง (SQLite)
CREATE TABLE IF NOT EXISTS room_requests (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  requester_type  TEXT    NOT NULL CHECK (requester_type IN ('student', 'lecturer', 'staff')),
  requester_id    TEXT    NOT NULL,
  requester_name  TEXT    NOT NULL,
  faculty         TEXT    NOT NULL,
  email           TEXT    NOT NULL,
  phone           TEXT    NOT NULL,
  room_code       TEXT    NOT NULL,
  booking_date    TEXT    NOT NULL,               -- YYYY-MM-DD
  start_time      TEXT    NOT NULL,               -- HH:MM
  end_time        TEXT    NOT NULL,               -- HH:MM
  attendees       INTEGER NOT NULL CHECK (attendees BETWEEN 1 AND 500),
  purpose         TEXT    NOT NULL,
  equipment       TEXT    NOT NULL DEFAULT '[]',  -- JSON array
  status          TEXT    NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  CHECK (start_time < end_time)
);

CREATE INDEX IF NOT EXISTS idx_room_requests_slot
  ON room_requests (room_code, booking_date);
