CREATE TABLE IF NOT EXISTS applications (
 id INTEGER PRIMARY KEY,
 first_name TEXT NOT NULL,
 email TEXT NOT NULL COLLATE NOCASE,
 platform TEXT NOT NULL,
 phone_model TEXT,
 watch TEXT NOT NULL,
 watch_model TEXT,
 watch_interest TEXT,
 consent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 consent_version TEXT NOT NULL DEFAULT 'tester-v1',
 status TEXT NOT NULL DEFAULT 'new',
 invited_at TEXT,
 notes TEXT,
 UNIQUE(email,platform)
);
