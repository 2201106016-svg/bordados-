import { INITIAL_DATASET } from '../src/data/pdfTruth';
import type { ProjectDataset, UserRole } from '../src/types/pdh';

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  APP_ENV?: string;
}

const VALID_ROLES: UserRole[] = [
  'Administrador',
  'Coordinador',
  'Analista',
  'Operador',
  'Consulta ejecutiva',
];

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json;charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function getRole(request: Request): UserRole {
  const r = request.headers.get('x-pdh-role') || 'Consulta ejecutiva';
  return VALID_ROLES.includes(r as UserRole) ? (r as UserRole) : 'Consulta ejecutiva';
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return json({ ok: true, runtime: 'cloudflare-workers', env: env.APP_ENV || 'production' });
    }

    if (url.pathname === '/api/dataset' && request.method === 'GET') {
      const stateRow = await env.DB.prepare(
        'SELECT version, last_synced_iso, guardianas_active_count, guardianas_status, finance_json FROM project_state WHERE id = 1'
      ).first<{
        version: number;
        last_synced_iso: string;
        guardianas_active_count: number | null;
        guardianas_status: ProjectDataset['guardianasStatus'];
        finance_json: string;
      }>();

      if (!stateRow) {
        return json(INITIAL_DATASET);
      }

      const [designsRes, alertsRes, casesRes, govRes, risksRes] = await Promise.all([
        env.DB.prepare('SELECT * FROM bordado_designs ORDER BY timestamp_iso DESC LIMIT 200').all(),
        env.DB.prepare('SELECT * FROM ia_watch_alerts ORDER BY detected_at DESC LIMIT 200').all(),
        env.DB.prepare('SELECT * FROM legal_cases').all(),
        env.DB.prepare('SELECT * FROM governance_decisions').all(),
        env.DB.prepare('SELECT * FROM risks').all(),
      ]);

      return json({
        ...INITIAL_DATASET,
        version: stateRow.version,
        lastSyncedIso: stateRow.last_synced_iso,
        guardianasActiveCount: stateRow.guardianas_active_count,
        guardianasStatus: stateRow.guardianas_status,
        finance: JSON.parse(stateRow.finance_json),
        designs: designsRes.results.length ? designsRes.results : INITIAL_DATASET.designs,
        alerts: alertsRes.results.length ? alertsRes.results : INITIAL_DATASET.alerts,
        legalCases: casesRes.results.length ? casesRes.results : INITIAL_DATASET.legalCases,
        governanceDecisions: govRes.results.length ? govRes.results : INITIAL_DATASET.governanceDecisions,
        risks: risksRes.results.length ? risksRes.results : INITIAL_DATASET.risks,
      });
    }

    if (url.pathname.startsWith('/api/')) {
      const role = getRole(request);
      if (role === 'Consulta ejecutiva' && request.method !== 'GET') {
        return json({ error: 'Acceso de solo lectura para Consulta ejecutiva.' }, 403);
      }
      return json({ error: `Ruta ${url.pathname} requiere sincronización D1.` }, 501);
    }

    return env.ASSETS.fetch(request);
  },
};
