-- Databasen "klyftig" (Cloudflare D1, lagras i EU). Ändras något här: gör samma ändring i databasen, i chatten med ägaren.
-- Tider är sekunder sedan 1970.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,      -- små bokstäver
  google_sub TEXT UNIQUE,          -- Googles id för kontot, om spelaren har loggat in med Google
  created_at INTEGER NOT NULL
);

-- Inloggade enheter. Bara ett avtryck (hash) av nyckeln sparas, så att en läckt databas inte går att logga in med.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id);

-- Engångskoder. Koden gäller bara i den webbläsare som bad om den (id är ett avtryck av en slumpad kaka).
CREATE TABLE IF NOT EXISTS codes (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS codes_email ON codes (email);

-- Framstegen, precis som de ligger i webbläsaren (PlayerState). version räknas upp vid varje sparning.
CREATE TABLE IF NOT EXISTS saves (
  user_id TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  version INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Räknare som stoppar missbruk, till exempel för många koder till samma adress.
CREATE TABLE IF NOT EXISTS limits (
  key TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  until INTEGER NOT NULL
);

-- Dagens slumptal för räkningen utan kakor. Gårdagens raderas, så att ingen kan kännas igen från en dag till en annan.
CREATE TABLE IF NOT EXISTS salts (
  day TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
