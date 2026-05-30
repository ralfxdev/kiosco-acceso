-- ============================================================
--  Kiosco de Acceso — Database Schema
--  PostgreSQL 17+
-- ============================================================

CREATE DATABASE kiosco_acceso;
\c kiosco_acceso;

-- ── Members ──────────────────────────────────────────────────
CREATE TABLE members (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100)        NOT NULL,
    access_code VARCHAR(10)         NOT NULL UNIQUE,
    status      VARCHAR(10)         NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'inactive')),
    created_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_members_access_code ON members(access_code);

-- ── Access Logs ───────────────────────────────────────────────
CREATE TABLE access_logs (
    id          SERIAL PRIMARY KEY,
    member_id   INT                 REFERENCES members(id) ON DELETE SET NULL,
    timestamp   TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    result      VARCHAR(10)         NOT NULL
                    CHECK (result IN ('granted', 'denied'))
);

CREATE INDEX idx_access_logs_member_id  ON access_logs(member_id);
CREATE INDEX idx_access_logs_timestamp  ON access_logs(timestamp DESC);

-- ── Seed Data ─────────────────────────────────────────────────
INSERT INTO members (name, access_code, status) VALUES
    ('Alice Johnson',   '102856',  'active'),
    ('Bob Smith',       '203967',    'active'),
    ('Carol Williams',  '304078',  'inactive'),
    ('David Brown',     '405089',  'active');