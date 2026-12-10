import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { INITIAL_DATASET } from './src/data/pdfTruth.ts';
import type {
  BordadoDesign,
  DataSnapshotVersion,
  GovernanceDecision,
  IaWatchAlert,
  LegalCase,
  ProjectDataset,
  RiskItem,
  StressTestResult,
  UserRole,
} from './src/types/pdh.ts';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'pdh-store.json');

const VALID_ROLES: UserRole[] = [
  'Administrador',
  'Coordinador',
  'Analista',
  'Operador',
  'Consulta ejecutiva',
];

function ensureStore(): ProjectDataset {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(INITIAL_DATASET, null, 2), 'utf-8');
    return structuredClone(INITIAL_DATASET);
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    return JSON.parse(raw) as ProjectDataset;
  } catch {
    fs.writeFileSync(STORE_PATH, JSON.stringify(INITIAL_DATASET, null, 2), 'utf-8');
    return structuredClone(INITIAL_DATASET);
  }
}

let store: ProjectDataset = ensureStore();
const snapshotsData = new Map<string, ProjectDataset>();
snapshotsData.set('snap-nov-2026', structuredClone(INITIAL_DATASET));

function persistStore(
  actorRole: UserRole,
  module: string,
  action: string,
  detail: string
) {
  store.version += 1;
  store.lastSyncedIso = new Date().toISOString();
  store.auditLogs.unshift({
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestampIso: store.lastSyncedIso,
    actorRole,
    module,
    action,
    detail,
  });
  store.auditLogs = store.auditLogs.slice(0, 120);
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

function getRole(req: express.Request): UserRole {
  const header = String(req.header('x-pdh-role') || 'Coordinador');
  return VALID_ROLES.includes(header as UserRole)
    ? (header as UserRole)
    : 'Consulta ejecutiva';
}

function requireRole(allowed: UserRole[]) {
  return (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    const role = getRole(req);
    if (!allowed.includes(role)) {
      res.status(403).json({
        error: `Acceso denegado para el rol "${role}". Se requiere uno de: ${allowed.join(', ')}.`,
      });
      return;
    }
    next();
  };
}

function cleanStr(input: unknown, maxLen = 240): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, version: store.version, lastSyncedIso: store.lastSyncedIso });
  });

  app.get('/api/dataset', (_req, res) => {
    res.json(store);
  });

  // BORDADO-SAFE: Add single or batch test/operational design records
  app.post(
    '/api/designs',
    requireRole(['Administrador', 'Coordinador', 'Operador']),
    (req, res) => {
      const role = getRole(req);
      const body = req.body ?? {};
      const title = cleanStr(body.title, 180);
      const community = cleanStr(body.community, 120);
      const technique = cleanStr(body.technique, 140);
      const batchCount = Math.min(50, Math.max(1, Number(body.batchCount || 1)));

      if (!title || !community) {
        res.status(400).json({ error: 'Título del diseño y comunidad son obligatorios.' });
        return;
      }

      const created: BordadoDesign[] = [];
      for (let i = 0; i < batchCount; i++) {
        const idx = store.designs.length + 1;
        const item: BordadoDesign = {
          id: `des-${Date.now()}-${i}`,
          code: `BS-IST-2026-${String(idx).padStart(3, '0')}`,
          title: batchCount > 1 ? `${title} (#${i + 1})` : title,
          community,
          technique: technique || 'Bordado tradicional a mano',
          timestampIso: new Date().toISOString(),
          hasCompleteEvidence: Boolean(body.hasCompleteEvidence ?? true),
          hasTimestampSeal: true,
          qrNfcGenerated: Boolean(body.qrNfcGenerated ?? true),
          communityValidated: Boolean(body.communityValidated ?? false),
          registrationMinutes: Math.max(5, Math.min(180, Number(body.registrationMinutes || 19))),
          costMxn: Math.max(50, Math.min(2500, Number(body.costMxn || 150))),
          isTestRecord: Boolean(body.isTestRecord ?? true),
          recordStatus: body.isTestRecord === false ? 'real_verificado' : 'simulado',
        };
        store.designs.unshift(item);
        created.push(item);
      }

      persistStore(
        role,
        'BORDADO-SAFE',
        batchCount > 1 ? `Simulación de volumen (+${batchCount} diseños)` : 'Registro de diseño',
        `${title} (${community})`
      );
      res.status(201).json({ created, dataset: store });
    }
  );

  // IA-WATCH: Create simulated or scanned alert
  app.post(
    '/api/alerts',
    requireRole(['Administrador', 'Coordinador', 'Analista', 'Operador']),
    (req, res) => {
      const role = getRole(req);
      const body = req.body ?? {};
      const designCode = cleanStr(body.designCode, 60);
      const allowedPlatforms = ['SHEIN', 'Temu', 'Amazon', 'AliExpress', 'Mercado Libre', 'Etsy'];
      const platform = allowedPlatforms.includes(body.platform) ? body.platform : 'SHEIN';

      if (!designCode) {
        res.status(400).json({ error: 'Código de diseño requerido.' });
        return;
      }

      const alert: IaWatchAlert = {
        id: `ia-${Date.now()}`,
        designCode,
        platform,
        similarityScore: Math.min(99.9, Math.max(40, Number(body.similarityScore || 86.5))),
        stage: 'verificacion_humana',
        humanVerification: 'pendiente',
        detectedAt: new Date().toISOString(),
        detectionHours: Math.max(0.5, Math.min(72, Number(body.detectionHours || 5.2))),
        listedPriceMxn: Math.max(80, Math.min(8000, Number(body.listedPriceMxn || 342))),
        evidencePackReady: false,
        isSimulated: Boolean(body.isSimulated ?? true),
      };

      store.alerts.unshift(alert);
      persistStore(role, 'IA-WATCH', 'Nueva coincidencia en revisión humana', `${designCode} en ${platform}`);
      res.status(201).json({ alert, dataset: store });
    }
  );

  // IA-WATCH: Mandatory human verification step
  app.patch(
    '/api/alerts/:id/verify',
    requireRole(['Administrador', 'Coordinador', 'Analista']),
    (req, res) => {
      const role = getRole(req);
      const alert = store.alerts.find((a) => a.id === req.params.id);
      if (!alert) {
        res.status(404).json({ error: 'Alerta no encontrada.' });
        return;
      }

      const decision = req.body?.humanVerification;
      if (!['pendiente', 'plagio_confirmado', 'falso_positivo'].includes(decision)) {
        res.status(400).json({ error: 'Decisión de verificación humana inválida.' });
        return;
      }

      alert.humanVerification = decision;
      if (decision === 'plagio_confirmado') {
        alert.evidencePackReady = Boolean(req.body?.evidencePackReady ?? true);
        alert.stage = alert.evidencePackReady ? 'reporte' : 'evidencia';
      } else if (decision === 'falso_positivo') {
        alert.stage = 'verificacion_humana';
        alert.evidencePackReady = false;
      } else {
        alert.stage = 'verificacion_humana';
      }

      persistStore(role, 'IA-WATCH', 'Verificación humana registrada', `${alert.id}: ${decision}`);
      res.json({ alert, dataset: store });
    }
  );

  // DEFENSA LEGAL: Create or advance legal case
  app.post(
    '/api/legal-cases',
    requireRole(['Administrador', 'Coordinador']),
    (req, res) => {
      const role = getRole(req);
      const body = req.body ?? {};
      const title = cleanStr(body.title, 200);
      if (!title) {
        res.status(400).json({ error: 'Título del caso requerido.' });
        return;
      }

      const newCase: LegalCase = {
        id: `leg-${Date.now()}`,
        title,
        jurisdiction: body.jurisdiction || 'México (Ley 2022 / INPI / IMPI / INDAUTOR)',
        stage: body.stage || 'identificado',
        productsRemoved: Math.max(0, Number(body.productsRemoved || 0)),
        reparationsMxn: Math.max(0, Number(body.reparationsMxn || 0)),
        legalCostMxn: Math.max(0, Number(body.legalCostMxn || 18000)),
        resolutionDays: body.resolutionDays ? Number(body.resolutionDays) : null,
        communityVetoApproved: Boolean(body.communityVetoApproved ?? false),
        linkedDesignCode: cleanStr(body.linkedDesignCode, 60) || 'BS-IST-2026-001',
        linkedAlertId: cleanStr(body.linkedAlertId, 60) || 'ia-001',
        statusNote: cleanStr(body.statusNote, 240) || 'Expediente registrado para validación comunitaria.',
        isSimulated: Boolean(body.isSimulated ?? true),
      };

      store.legalCases.unshift(newCase);
      persistStore(role, 'Defensa Legal', 'Nuevo expediente legal', `${title} (${newCase.jurisdiction})`);
      res.status(201).json({ legalCase: newCase, dataset: store });
    }
  );

  app.patch(
    '/api/legal-cases/:id',
    requireRole(['Administrador', 'Coordinador']),
    (req, res) => {
      const role = getRole(req);
      const item = store.legalCases.find((c) => c.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Expediente legal no encontrado.' });
        return;
      }

      const nextStage = req.body?.stage;
      if (
        ['identificado', 'documentado', 'presentado', 'en_proceso', 'retiro_producto', 'reparacion', 'ganado'].includes(
          nextStage
        )
      ) {
        if (
          ['presentado', 'en_proceso', 'retiro_producto', 'reparacion', 'ganado'].includes(nextStage) &&
          !item.communityVetoApproved &&
          !req.body?.communityVetoApproved
        ) {
          res.status(409).json({
            error:
              'Bloqueo de gobernanza: ningún litigio puede presentarse sin consentimiento expreso de la Asamblea Comunitaria.',
          });
          return;
        }
        item.stage = nextStage;
      }

      if (typeof req.body?.communityVetoApproved === 'boolean') {
        item.communityVetoApproved = req.body.communityVetoApproved;
      }
      if (typeof req.body?.productsRemoved === 'number') {
        item.productsRemoved = Math.max(0, req.body.productsRemoved);
      }
      if (typeof req.body?.reparationsMxn === 'number') {
        item.reparationsMxn = Math.max(0, req.body.reparationsMxn);
      }

      persistStore(role, 'Defensa Legal', 'Actualización de expediente', `${item.id} -> ${item.stage}`);
      res.json({ legalCase: item, dataset: store });
    }
  );

  // GOBERNANZA COMUNITARIA: Manual assembly deliberation / veto (no automatic approval)
  app.patch(
    '/api/governance/:id',
    requireRole(['Administrador', 'Coordinador']),
    (req, res) => {
      const role = getRole(req);
      const decision = store.governanceDecisions.find((g) => g.id === req.params.id);
      if (!decision) {
        res.status(404).json({ error: 'Decisión de Asamblea no encontrada.' });
        return;
      }

      const { vetoStatus, quorumParticipants, assemblyDate } = req.body ?? {};
      if (
        !['en_deliberacion', 'aprobado_asamblea', 'vetado_comunidad', 'requiere_consulta'].includes(
          vetoStatus
        )
      ) {
        res.status(400).json({ error: 'Estado de veto comunitario inválido.' });
        return;
      }

      if (vetoStatus === 'aprobado_asamblea' && Number(quorumParticipants || decision.quorumParticipants) < 15) {
        res.status(409).json({
          error: 'No es posible registrar aprobación automática sin quórum mínimo presencial de Asamblea (>= 15 participantes).',
        });
        return;
      }

      decision.vetoStatus = vetoStatus;
      if (typeof quorumParticipants === 'number') {
        decision.quorumParticipants = Math.max(0, quorumParticipants);
      }
      if (typeof assemblyDate === 'string' && assemblyDate.trim()) {
        decision.assemblyDate = assemblyDate.trim();
      }

      persistStore(role, 'Gobernanza Comunitaria', 'Registro de resolución de Asamblea', `${decision.title}: ${vetoStatus}`);
      res.json({ decision, dataset: store });
    }
  );

  app.post(
    '/api/governance/guardianas',
    requireRole(['Administrador', 'Coordinador']),
    (req, res) => {
      const role = getRole(req);
      const count = req.body?.count;
      if (count !== null && (typeof count !== 'number' || count < 0 || count > 200)) {
        res.status(400).json({ error: 'Número de guardianas inválido.' });
        return;
      }
      store.guardianasActiveCount = count;
      store.guardianasStatus = count === null ? 'pendiente_captura' : 'real_verificado';
      persistStore(role, 'Gobernanza Comunitaria', 'Actualización de guardianas activas', `Valor: ${count ?? 'Pendiente'}`);
      res.json({ dataset: store });
    }
  );

  // FINANZAS: Update current actuals while preserving Nov-2026 historical snapshot
  app.put(
    '/api/finance',
    requireRole(['Administrador', 'Coordinador']),
    (req, res) => {
      const role = getRole(req);
      const body = req.body ?? {};
      const receivedMxn = Number(body.receivedMxn ?? store.finance.currentActuals.receivedMxn);
      const exercisedMxn = Number(body.exercisedMxn ?? store.finance.currentActuals.exercisedMxn);
      const committedMxn = Number(body.committedMxn ?? store.finance.currentActuals.committedMxn);
      const confirmedFundingMxn = Number(body.confirmedFundingMxn ?? store.finance.confirmedFundingMxn);

      if ([receivedMxn, exercisedMxn, committedMxn, confirmedFundingMxn].some((n) => Number.isNaN(n) || n < 0)) {
        res.status(400).json({ error: 'Los montos financieros deben ser números positivos.' });
        return;
      }
      if (exercisedMxn > receivedMxn && receivedMxn > 0) {
        res.status(400).json({ error: 'El monto ejercido no puede superar el monto realmente recibido.' });
        return;
      }

      store.finance.confirmedFundingMxn = confirmedFundingMxn;
      store.finance.pendingProcurementMxn = Math.max(0, store.finance.approvedBudgetMxn - confirmedFundingMxn);
      store.finance.currentActuals = {
        receivedMxn,
        exercisedMxn,
        committedMxn,
        lastUpdatedIso: new Date().toISOString(),
        updatedBy: role,
        status: 'real_verificado',
      };

      persistStore(
        role,
        'Finanzas y Presupuesto',
        'Actualización de ejecución financiera',
        `Confirmado: $${confirmedFundingMxn} · Recibido: $${receivedMxn} · Ejercido: $${exercisedMxn}`
      );
      res.json({ finance: store.finance, dataset: store });
    }
  );

  // MONITORING & EVALUATION: Capture periodic measurement
  app.post(
    '/api/indicators/:id/capture',
    requireRole(['Administrador', 'Coordinador', 'Analista']),
    (req, res) => {
      const role = getRole(req);
      const indicator = store.indicators.find((i) => i.id === req.params.id);
      if (!indicator) {
        res.status(404).json({ error: 'Indicador no encontrado.' });
        return;
      }

      const periodType = req.body?.periodType;
      const periodLabel = cleanStr(req.body?.periodLabel, 80);
      const value = req.body?.value === null || req.body?.value === '' ? null : Number(req.body?.value);
      const status = req.body?.status || 'real_verificado';
      const notes = cleanStr(req.body?.notes, 240);

      if (!['Mensual', 'Trimestral', 'Anual'].includes(periodType) || !periodLabel) {
        res.status(400).json({ error: 'Periodicidad y etiqueta de periodo son obligatorias.' });
        return;
      }

      indicator.captures.unshift({
        id: `cap-${Date.now()}`,
        periodType,
        periodLabel,
        value,
        status,
        capturedAt: new Date().toISOString().slice(0, 10),
        notes,
      });

      if (value !== null && !Number.isNaN(value)) {
        indicator.currentValue = value;
        indicator.currentStatus = status;
        const ratio = indicator.target2028 > 0 ? value / indicator.target2028 : 0;
        indicator.trafficLight = ratio >= 0.7 ? 'verde' : ratio >= 0.3 ? 'amarillo' : 'rojo';
      }

      persistStore(role, 'Monitoring & Evaluation', 'Captura de indicador', `${indicator.name} (${periodLabel})`);
      res.status(201).json({ indicator, dataset: store });
    }
  );

  // RISK INTELLIGENCE: Update probability/impact/mitigation/state
  app.patch(
    '/api/risks/:id',
    requireRole(['Administrador', 'Coordinador', 'Analista']),
    (req, res) => {
      const role = getRole(req);
      const risk = store.risks.find((r) => r.id === req.params.id);
      if (!risk) {
        res.status(404).json({ error: 'Riesgo no encontrado.' });
        return;
      }

      const prob = Number(req.body?.probability ?? risk.probability);
      const imp = Number(req.body?.impact ?? risk.impact);
      risk.probability = Math.min(5, Math.max(1, prob)) as RiskItem['probability'];
      risk.impact = Math.min(5, Math.max(1, imp)) as RiskItem['impact'];
      if (typeof req.body?.mitigation === 'string' && req.body.mitigation.trim()) {
        risk.mitigation = cleanStr(req.body.mitigation, 300);
      }
      if (['Activo', 'En mitigación', 'Monitoreo', 'Crítico'].includes(req.body?.state)) {
        risk.state = req.body.state;
      }

      persistStore(role, 'Risk Intelligence', 'Evaluación de riesgo actualizada', `${risk.id} (P:${risk.probability}×I:${risk.impact})`);
      res.json({ risk, dataset: store });
    }
  );

  // STRESS TESTING LAB: Persist simulation runs
  app.post(
    '/api/stress-runs',
    requireRole(['Administrador', 'Coordinador', 'Analista', 'Operador']),
    (req, res) => {
      const role = getRole(req);
      const run = req.body as StressTestResult;
      if (!run || !run.id || !run.config) {
        res.status(400).json({ error: 'Resultado de prueba de estrés inválido.' });
        return;
      }
      store.stressRuns.unshift(run);
      store.stressRuns = store.stressRuns.slice(0, 40);
      persistStore(
        role,
        'Stress Testing Lab',
        `Simulación ${run.config.methodology} (${run.config.moduleKey})`,
        `Preset ${run.config.preset} · Score ${run.capacityScorePct}%`
      );
      res.status(201).json({ dataset: store });
    }
  );

  // SYSTEM ADMIN: Data version snapshots & restore
  app.post(
    '/api/snapshots',
    requireRole(['Administrador', 'Coordinador']),
    (req, res) => {
      const role = getRole(req);
      const label = cleanStr(req.body?.label, 120) || `Respaldo manual v${store.version}`;
      const id = `snap-${Date.now()}`;
      const snapMeta: DataSnapshotVersion = {
        id,
        createdAtIso: new Date().toISOString(),
        label,
        createdByRole: role,
        summary: `v${store.version} · ${store.designs.length} diseños · ${store.alerts.length} alertas · ${store.risks.length} riesgos`,
      };
      snapshotsData.set(id, structuredClone(store));
      store.snapshots.unshift(snapMeta);
      persistStore(role, 'System Administration', 'Creación de respaldo versionado', label);
      res.status(201).json({ snapshot: snapMeta, dataset: store });
    }
  );

  app.post(
    '/api/snapshots/:id/restore',
    requireRole(['Administrador']),
    (req, res) => {
      const role = getRole(req);
      const target = snapshotsData.get(req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Snapshot no disponible en memoria de sesión.' });
        return;
      }
      const existingSnapshots = [...store.snapshots];
      store = structuredClone(target);
      store.snapshots = existingSnapshots;
      persistStore(role, 'System Administration', 'Restauración de versión', `Restaurado ${req.params.id}`);
      res.json({ dataset: store });
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PDH Project Intelligence server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
