export type DataStatus =
  | 'real_verificado'
  | 'meta'
  | 'proyeccion'
  | 'simulado'
  | 'pendiente_captura'
  | 'linea_base_pendiente'
  | 'no_disponible';

export type ProjectPeriod = '2026' | '2027' | '2028' | 'acumulado';

export type UserRole =
  | 'Administrador'
  | 'Coordinador'
  | 'Analista'
  | 'Operador'
  | 'Consulta ejecutiva';

export type ModuleId =
  | 'overview'
  | 'theory-of-change'
  | 'problem-intelligence'
  | 'beneficiaries'
  | 'bordado-safe'
  | 'ia-watch'
  | 'legal-defense'
  | 'governance'
  | 'finance'
  | 'monitoring'
  | 'risks'
  | 'stress-testing'
  | 'reports'
  | 'admin';

export interface SourcedValue<T> {
  value: T | null;
  status: DataStatus;
  source: string;
  unit: string;
  period: string;
  note?: string;
}

export type TocStage =
  | 'problema'
  | 'actividades'
  | 'outputs'
  | 'outcomes'
  | 'cambio_esperado'
  | 'impacto';

export interface TocNode {
  id: string;
  stage: TocStage;
  title: string;
  summary: string;
  indicators: string[];
  relatedActivities: string[];
  responsible: string;
  requiredResources: string;
  dependencies: string[];
  risks: string[];
  progressPercent: number | null;
  progressStatus: DataStatus;
  evidence: string;
  expectedResult: string;
  failureEffect: string;
}

export interface BordadoDesign {
  id: string;
  code: string;
  title: string;
  community: string;
  technique: string;
  timestampIso: string;
  hasCompleteEvidence: boolean;
  hasTimestampSeal: boolean;
  qrNfcGenerated: boolean;
  communityValidated: boolean;
  registrationMinutes: number;
  costMxn: number;
  isTestRecord: boolean;
  recordStatus: DataStatus;
}

export type IaWatchWorkflowStage =
  | 'diseno_registrado'
  | 'monitoreo'
  | 'coincidencia'
  | 'verificacion_humana'
  | 'evidencia'
  | 'reporte';

export interface IaWatchAlert {
  id: string;
  designCode: string;
  platform: 'SHEIN' | 'Temu' | 'Amazon' | 'AliExpress' | 'Mercado Libre' | 'Etsy';
  similarityScore: number;
  stage: IaWatchWorkflowStage;
  humanVerification: 'pendiente' | 'plagio_confirmado' | 'falso_positivo';
  detectedAt: string;
  detectionHours: number;
  listedPriceMxn: number;
  evidencePackReady: boolean;
  isSimulated: boolean;
}

export type LegalStage =
  | 'identificado'
  | 'documentado'
  | 'presentado'
  | 'en_proceso'
  | 'retiro_producto'
  | 'reparacion'
  | 'ganado';

export interface LegalCase {
  id: string;
  title: string;
  jurisdiction: 'México (Ley 2022 / INPI / IMPI / INDAUTOR)' | 'Estados Unidos' | 'Unión Europea';
  stage: LegalStage;
  productsRemoved: number;
  reparationsMxn: number;
  legalCostMxn: number;
  resolutionDays: number | null;
  communityVetoApproved: boolean;
  linkedDesignCode: string;
  linkedAlertId: string;
  statusNote: string;
  isSimulated: boolean;
}

export interface GovernanceDecision {
  id: string;
  title: string;
  category: 'licencia' | 'patronato' | 'direccion' | 'asamblea';
  community: string;
  bilingualSummaryEs: string;
  bilingualSummaryZapotec: string;
  assemblyDate: string;
  quorumParticipants: number;
  vetoStatus: 'en_deliberacion' | 'aprobado_asamblea' | 'vetado_comunidad' | 'requiere_consulta';
  requiresManualConsensus: true;
  recordedBy: string;
}

export interface FinancialState {
  approvedBudgetMxn: number;
  confirmedFundingMxn: number;
  confirmedFunder: string;
  pendingProcurementMxn: number;
  teamAndOpsPercent: number;
  programsPercent: number;
  historicalSnapshotNov2026: {
    dateLabel: string;
    reportedActivityProgressPct: number;
    receivedMxn: number;
    exercisedMxn: number;
    note: string;
  };
  currentActuals: {
    receivedMxn: number;
    exercisedMxn: number;
    committedMxn: number;
    lastUpdatedIso: string;
    updatedBy: string;
    status: DataStatus;
  };
  yearlyPlan: Array<{
    year: '2026' | '2027' | '2028';
    plannedBudgetMxn: number;
    confirmedMxn: number;
    pendingMxn: number;
    workshopsTarget: number;
  }>;
}

export interface MeIndicator {
  id: string;
  name: string;
  definition: string;
  formula: string;
  unit: string;
  baseline: string;
  baselineStatus: DataStatus;
  target2028: number;
  targetLabel: string;
  currentValue: number | null;
  currentStatus: DataStatus;
  periodicity: 'Mensual' | 'Trimestral' | 'Anual';
  responsible: string;
  verificationSource: string;
  documentaryEvidence: string;
  trafficLight: 'verde' | 'amarillo' | 'rojo' | 'pendiente';
  captures: Array<{
    id: string;
    periodType: 'Mensual' | 'Trimestral' | 'Anual';
    periodLabel: string;
    value: number | null;
    status: DataStatus;
    capturedAt: string;
    notes: string;
  }>;
}

export interface RiskItem {
  id: string;
  title: string;
  category: 'Tecnológico' | 'Mercado / Plataformas' | 'Financiero' | 'Teoría del Cambio' | 'Comunitario / Cultural' | 'Jurídico';
  probability: 1 | 2 | 3 | 4 | 5;
  impact: 1 | 2 | 3 | 4 | 5;
  affectedComponent: string;
  mitigation: string;
  responsible: string;
  state: 'Activo' | 'En mitigación' | 'Monitoreo' | 'Crítico';
  fromPdf: boolean;
}

export type TestMethodology = 'stress_testing' | 'load_testing' | 'scenario_simulation';

export type TestIntensityPreset = 'Normal' | 'Alto' | 'Crítico' | 'Extremo';

export type StressModuleKey = 'bordado-safe' | 'ia-watch' | 'legal-defense' | 'governance' | 'finance' | 'integral';

export interface StressTestConfig {
  moduleKey: StressModuleKey;
  methodology: TestMethodology;
  preset: TestIntensityPreset;
  dataVolume: number;
  concurrentUsers: number;
  durationMinutes: number;
  intensityPercent: number;
  requestsPerSecond: number;
  simulatedFailureRatePct: number;
  resourceDelayDays: number;
  budgetReductionPct: number;
  integralFails: {
    bordadoDown: boolean;
    iaWatchDown: boolean;
    evidenceInsufficient: boolean;
    noCommunityApproval: boolean;
    budgetCut50: boolean;
  };
}

export interface StressTestResult {
  id: string;
  runAtIso: string;
  config: StressTestConfig;
  isLocalSimulation: true;
  disclaimer: string;
  metrics: Array<{
    label: string;
    value: string;
    unit: string;
    threshold: string;
    status: 'nominal' | 'degradado' | 'critico';
  }>;
  capacityScorePct: number;
  breakingPointSummary: string;
  propagationChain: Array<{
    component: string;
    impactLevel: 'estable' | 'parcial' | 'bloqueado';
    reason: string;
  }>;
  recommendations: string[];
}

export interface WhatIfParams {
  fundingPct: number;
  designsRegistered: number;
  plagiarismPressureMultiplier: number;
  platformResponseDays: number;
  activeGuardianas: number;
  legalDelayMonths: number;
}

export interface AuditLogEntry {
  id: string;
  timestampIso: string;
  actorRole: UserRole;
  module: string;
  action: string;
  detail: string;
}

export interface DataSnapshotVersion {
  id: string;
  createdAtIso: string;
  label: string;
  createdByRole: UserRole;
  summary: string;
}

export interface ProjectDataset {
  version: number;
  lastSyncedIso: string;
  designs: BordadoDesign[];
  alerts: IaWatchAlert[];
  legalCases: LegalCase[];
  governanceDecisions: GovernanceDecision[];
  guardianasActiveCount: number | null;
  guardianasStatus: DataStatus;
  finance: FinancialState;
  indicators: MeIndicator[];
  risks: RiskItem[];
  stressRuns: StressTestResult[];
  auditLogs: AuditLogEntry[];
  snapshots: DataSnapshotVersion[];
}
