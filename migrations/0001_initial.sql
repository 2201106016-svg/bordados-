-- PDH Project Intelligence — Cloudflare D1 Initial Schema (2026–2028)
-- Centro de Innovación Jurídica y Tecnológica para la Salvaguardia del Patrimonio Cultural Zapoteca e Ikoots A.C.

CREATE TABLE IF NOT EXISTS project_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL DEFAULT 1,
  last_synced_iso TEXT NOT NULL,
  guardianas_active_count INTEGER,
  guardianas_status TEXT NOT NULL DEFAULT 'pendiente_captura',
  finance_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bordado_designs (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  community TEXT NOT NULL,
  technique TEXT NOT NULL,
  timestamp_iso TEXT NOT NULL,
  has_complete_evidence INTEGER NOT NULL DEFAULT 1,
  has_timestamp_seal INTEGER NOT NULL DEFAULT 1,
  qr_nfc_generated INTEGER NOT NULL DEFAULT 1,
  community_validated INTEGER NOT NULL DEFAULT 0,
  registration_minutes INTEGER NOT NULL DEFAULT 19,
  cost_mxn INTEGER NOT NULL DEFAULT 150,
  is_test_record INTEGER NOT NULL DEFAULT 1,
  record_status TEXT NOT NULL DEFAULT 'simulado'
);

CREATE TABLE IF NOT EXISTS ia_watch_alerts (
  id TEXT PRIMARY KEY,
  design_code TEXT NOT NULL,
  platform TEXT NOT NULL,
  similarity_score REAL NOT NULL,
  stage TEXT NOT NULL,
  human_verification TEXT NOT NULL DEFAULT 'pendiente',
  detected_at TEXT NOT NULL,
  detection_hours REAL NOT NULL,
  listed_price_mxn INTEGER NOT NULL,
  evidence_pack_ready INTEGER NOT NULL DEFAULT 0,
  is_simulated INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS legal_cases (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  stage TEXT NOT NULL,
  products_removed INTEGER NOT NULL DEFAULT 0,
  reparations_mxn INTEGER NOT NULL DEFAULT 0,
  legal_cost_mxn INTEGER NOT NULL DEFAULT 0,
  resolution_days INTEGER,
  community_veto_approved INTEGER NOT NULL DEFAULT 0,
  linked_design_code TEXT NOT NULL,
  linked_alert_id TEXT NOT NULL,
  status_note TEXT NOT NULL,
  is_simulated INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS governance_decisions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  community TEXT NOT NULL,
  bilingual_summary_es TEXT NOT NULL,
  bilingual_summary_zapotec TEXT NOT NULL,
  assembly_date TEXT NOT NULL,
  quorum_participants INTEGER NOT NULL DEFAULT 0,
  veto_status TEXT NOT NULL DEFAULT 'en_deliberacion',
  recorded_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS me_indicators (
  id TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS risks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  probability INTEGER NOT NULL,
  impact INTEGER NOT NULL,
  affected_component TEXT NOT NULL,
  mitigation TEXT NOT NULL,
  responsible TEXT NOT NULL,
  state TEXT NOT NULL,
  from_pdf INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS stress_runs (
  id TEXT PRIMARY KEY,
  run_at_iso TEXT NOT NULL,
  payload_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp_iso TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  module TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_designs_community ON bordado_designs(community);
CREATE INDEX IF NOT EXISTS idx_alerts_verification ON ia_watch_alerts(human_verification);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp_iso DESC);
