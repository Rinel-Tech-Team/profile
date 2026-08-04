-- 1. Buat / Update Table admins
CREATE TABLE IF NOT EXISTS admins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) UNIQUE,
  username VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index untuk performa query
CREATE INDEX IF NOT EXISTS idx_admins_username ON admins(username);
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);

INSERT INTO admins (email, username, password, full_name) VALUES (
  'superadmin@rtn.com',
  'superadmin',
  '$2b$10$j.wW1KkQCqMX/pIfK45u2e2sf9fLlrFQD6/wKbpzTHSUYtgumlJau',
  'Rinel Tech Administrator'
);
