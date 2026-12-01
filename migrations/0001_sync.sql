CREATE TABLE users (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, verifier TEXT NOT NULL,
 version INTEGER NOT NULL DEFAULT 0, write_id TEXT NOT NULL DEFAULT ''
);
CREATE TABLE sessions (
 token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
);
CREATE INDEX session_expiry ON sessions(expires);
CREATE TABLE journal (
 user_id TEXT NOT NULL REFERENCES users(id), part INTEGER NOT NULL, data TEXT NOT NULL,
 PRIMARY KEY(user_id, part)
);
CREATE TABLE login_attempts (bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL);
