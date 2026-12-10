import type {
  DataStatus,
  ProjectDataset,
  StressTestConfig,
  StressTestResult,
  WhatIfParams,
} from '../types/pdh';

export function formatMxn(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Pendiente';
  }
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPct(val: number | null | undefined, decimals = 1): string {
  if (val === null || val === undefined || Number.isNaN(val)) {
    return 'Pendiente';
  }
  return `${val.toFixed(decimals)}%`;
}

export function statusLabel(status: DataStatus): string {
  const map: Record<DataStatus, string> = {
    real_verificado: 'Dato real verificado',
    meta: 'Meta 2028',
    proyeccion: 'Proyección',
    simulado: 'Dato simulado',
    pendiente_captura: 'Pendiente de captura',
    linea_base_pendiente: 'Línea base por levantar',
    no_disponible: 'No disponible',
  };
  return map[status];
}

export function computeFinancialSummary(dataset: ProjectDataset) {
  const { finance } = dataset;
  const total = finance.approvedBudgetMxn;
  const confirmed = finance.confirmedFundingMxn;
  const pending = Math.max(0, total - confirmed);
  const confirmedPct = total > 0 ? (confirmed / total) * 100 : 0;
  const pendingPct = total > 0 ? (pending / total) * 100 : 0;
  const teamOpsMxn = Math.round((total * finance.teamAndOpsPercent) / 100);
  const programsMxn = total - teamOpsMxn;
  const received = finance.currentActuals.receivedMxn;
  const exercised = finance.currentActuals.exercisedMxn;
  const committed = finance.currentActuals.committedMxn;
  const availableFromReceived = Math.max(0, received - exercised - committed);
  const executionVsApprovedPct = total > 0 ? (exercised / total) * 100 : 0;

  return {
    total,
    confirmed,
    pending,
    confirmedPct,
    pendingPct,
    teamOpsMxn,
    programsMxn,
    received,
    exercised,
    committed,
    availableFromReceived,
    executionVsApprovedPct,
  };
}

export function computeOperationalMetrics(dataset: ProjectDataset) {
  const realDesigns = dataset.designs.filter((d) => !d.isTestRecord);
  const testDesigns = dataset.designs.filter((d) => d.isTestRecord);
  const allDesigns = dataset.designs;

  const completeEvidenceCount = allDesigns.filter((d) => d.hasCompleteEvidence).length;
  const timestampSealCount = allDesigns.filter((d) => d.hasTimestampSeal).length;
  const qrNfcCount = allDesigns.filter((d) => d.qrNfcGenerated).length;
  const validatedCount = allDesigns.filter((d) => d.communityValidated).length;
  const avgRegMinutes =
    allDesigns.length > 0
      ? allDesigns.reduce((acc, d) => acc + d.registrationMinutes, 0) / allDesigns.length
      : null;
  const avgCostMxn =
    allDesigns.length > 0
      ? allDesigns.reduce((acc, d) => acc + d.costMxn, 0) / allDesigns.length
      : null;

  const totalAlerts = dataset.alerts.length;
  const confirmedPlagiarism = dataset.alerts.filter(
    (a) => a.humanVerification === 'plagio_confirmado'
  ).length;
  const falsePositives = dataset.alerts.filter(
    (a) => a.humanVerification === 'falso_positivo'
  ).length;
  const pendingReview = dataset.alerts.filter(
    (a) => a.humanVerification === 'pendiente'
  ).length;
  const verifiedAlertsCount = confirmedPlagiarism + falsePositives;
  const verifiedPct = totalAlerts > 0 ? (verifiedAlertsCount / totalAlerts) * 100 : 0;
  const avgDetectionHours =
    totalAlerts > 0
      ? dataset.alerts.reduce((acc, a) => acc + a.detectionHours, 0) / totalAlerts
      : null;

  const projectCases = dataset.legalCases.filter((c) => c.id !== 'leg-ref-2025');
  const wonCases = projectCases.filter((c) => c.stage === 'ganado').length;
  const removedProducts = projectCases.reduce((acc, c) => acc + c.productsRemoved, 0);
  const totalReparationsMxn = projectCases.reduce((acc, c) => acc + c.reparationsMxn, 0);
  const totalLegalCostMxn = projectCases.reduce((acc, c) => acc + c.legalCostMxn, 0);

  return {
    designs: {
      realCount: realDesigns.length,
      testCount: testDesigns.length,
      totalRecordsInSystem: allDesigns.length,
      target: 500,
      pendingToTarget: Math.max(0, 500 - realDesigns.length),
      completeEvidenceCount,
      timestampSealCount,
      qrNfcCount,
      validatedCount,
      avgRegMinutes,
      avgCostMxn,
    },
    iaWatch: {
      platformsMonitored: 6,
      designsAnalyzed: allDesigns.length,
      totalMatches: totalAlerts,
      confirmedPlagiarism,
      falsePositives,
      pendingReview,
      verifiedPct,
      avgDetectionHours,
    },
    legal: {
      totalProjectCases: projectCases.length,
      wonCases,
      targetWon: 3,
      removedProducts,
      totalReparationsMxn,
      totalLegalCostMxn,
    },
  };
}

export function runStressSimulation(config: StressTestConfig): StressTestResult {
  const presetMultiplier: Record<StressTestConfig['preset'], number> = {
    Normal: 1.0,
    Alto: 1.45,
    Crítico: 2.1,
    Extremo: 3.0,
  };

  const loadFactor =
    presetMultiplier[config.preset] *
    (config.intensityPercent / 50) *
    (1 + config.simulatedFailureRatePct / 100);

  const methodFactor =
    config.methodology === 'stress_testing'
      ? 1.25
      : config.methodology === 'load_testing'
        ? 0.9
        : 1.05;

  const effectiveLoad = loadFactor * methodFactor;
  const nowIso = new Date().toISOString();
  const id = `stress-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  let capacityScorePct = 100;
  const metrics: StressTestResult['metrics'] = [];
  const propagationChain: StressTestResult['propagationChain'] = [];
  const recommendations: string[] = [];
  let breakingPointSummary = '';

  if (config.moduleKey === 'bordado-safe') {
    const volFactor = config.dataVolume / 500;
    const responseMs = Math.round(140 * Math.pow(volFactor, 0.45) * (1 + config.concurrentUsers / 80) * effectiveLoad);
    const errorRate = Math.min(48, Number((config.simulatedFailureRatePct * 0.65 + Math.max(0, config.concurrentUsers - 120) * 0.08).toFixed(2)));
    const throughputRps = Math.max(4, Math.round(config.requestsPerSecond / Math.max(1, effectiveLoad * 0.6)));
    const cpuMemPct = Math.min(99, Math.round(28 + volFactor * 12 + config.concurrentUsers * 0.28 * effectiveLoad));
    const recoverySec = Math.round(12 + errorRate * 2.4 + config.resourceDelayDays * 1.5);

    capacityScorePct = Math.max(8, Math.round(100 - errorRate * 1.4 - Math.max(0, responseMs - 400) / 35));
    breakingPointSummary =
      responseMs > 1200 || errorRate > 12
        ? `Degradación severa a partir de ${config.dataVolume.toLocaleString('es-MX')} registros con ${config.concurrentUsers} usuarios concurrentes (latencia ${responseMs} ms).`
        : `Operación estable en simulación para ${config.dataVolume.toLocaleString('es-MX')} registros (${throughputRps} req/s sostenidos).`;

    metrics.push(
      {
        label: 'Tiempo de respuesta p95',
        value: `${responseMs}`,
        unit: 'ms',
        threshold: '< 600 ms',
        status: responseMs < 600 ? 'nominal' : responseMs < 1200 ? 'degradado' : 'critico',
      },
      {
        label: 'Tasa de error (QR/NFC y duplicados)',
        value: `${errorRate}`,
        unit: '%',
        threshold: '< 2.0%',
        status: errorRate < 2 ? 'nominal' : errorRate < 8 ? 'degradado' : 'critico',
      },
      {
        label: 'Capacidad de procesamiento',
        value: `${throughputRps}`,
        unit: 'reg/s',
        threshold: '>= 25 reg/s',
        status: throughputRps >= 25 ? 'nominal' : throughputRps >= 12 ? 'degradado' : 'critico',
      },
      {
        label: 'Uso estimado de recursos R2/D1',
        value: `${cpuMemPct}`,
        unit: '%',
        threshold: '< 75%',
        status: cpuMemPct < 75 ? 'nominal' : cpuMemPct < 90 ? 'degradado' : 'critico',
      },
      {
        label: 'Tiempo de recuperación',
        value: `${recoverySec}`,
        unit: 'seg',
        threshold: '< 30 seg',
        status: recoverySec < 30 ? 'nominal' : recoverySec < 60 ? 'degradado' : 'critico',
      }
    );

    propagationChain.push(
      {
        component: 'BORDADO-SAFE (Captura y Sello)',
        impactLevel: errorRate > 10 ? 'bloqueado' : responseMs > 700 ? 'parcial' : 'estable',
        reason: `Carga simulada de ${config.dataVolume.toLocaleString('es-MX')} registros e imágenes masivas.`,
      },
      {
        component: 'IA-WATCH (Cola de referencia)',
        impactLevel: errorRate > 10 ? 'parcial' : 'estable',
        reason: 'Registros con fallo de hash o duplicados retrasan la indexación visual.',
      },
      {
        component: 'Defensa Legal (Prueba fechada)',
        impactLevel: errorRate > 15 ? 'bloqueado' : 'estable',
        reason: 'Sin sello de tiempo íntegro se debilita la cadena probatoria.',
      }
    );

    recommendations.push(
      'Activar colas asíncronas (Cloudflare Queues) para compresión y hash de imágenes por encima de 1,000 diseños.',
      'Mantener deduplicación determinística previa a la emisión de códigos QR/NFC.'
    );
  } else if (config.moduleKey === 'ia-watch') {
    const volFactor = config.dataVolume / 500;
    const detectionHours = Number((2.5 * Math.pow(volFactor, 0.4) * effectiveLoad + config.resourceDelayDays * 0.4).toFixed(1));
    const alertsGenerated = Math.round(config.dataVolume * 0.14 * (config.intensityPercent / 50));
    const falsePositiveRate = Math.min(45, Number((8 + config.simulatedFailureRatePct * 0.7 + (effectiveLoad - 1) * 4).toFixed(1)));
    const labeledPrecision = Math.max(48, Number((96 - falsePositiveRate * 0.85).toFixed(1)));
    const pendingBacklog = Math.round(alertsGenerated * Math.min(0.92, 0.25 + effectiveLoad * 0.22));
    const processedPerHour = Math.max(10, Math.round(140 / Math.max(0.8, effectiveLoad)));

    capacityScorePct = Math.max(10, Math.round(labeledPrecision - pendingBacklog / Math.max(15, alertsGenerated * 0.03)));
    breakingPointSummary =
      pendingBacklog > alertsGenerated * 0.6
        ? `Cuello de botella en verificación humana: ${pendingBacklog} alertas acumuladas superan la capacidad de revisión.`
        : `Flujo de detección controlado con precisión en datos etiquetados del ${labeledPrecision}%.`;

    metrics.push(
      {
        label: 'Tiempo de detección estimado',
        value: `${detectionHours}`,
        unit: 'horas',
        threshold: '< 12 h',
        status: detectionHours < 12 ? 'nominal' : detectionHours < 24 ? 'degradado' : 'critico',
      },
      {
        label: 'Alertas procesadas / hora',
        value: `${processedPerHour}`,
        unit: 'alertas/h',
        threshold: '>= 50 /h',
        status: processedPerHour >= 50 ? 'nominal' : processedPerHour >= 25 ? 'degradado' : 'critico',
      },
      {
        label: 'Precisión en datos de prueba etiquetados',
        value: `${labeledPrecision}`,
        unit: '%',
        threshold: '>= 85%',
        status: labeledPrecision >= 85 ? 'nominal' : labeledPrecision >= 72 ? 'degradado' : 'critico',
      },
      {
        label: 'Tasa de falsos positivos',
        value: `${falsePositiveRate}`,
        unit: '%',
        threshold: '< 12%',
        status: falsePositiveRate < 12 ? 'nominal' : falsePositiveRate < 22 ? 'degradado' : 'critico',
      },
      {
        label: 'Alertas pendientes de revisión humana',
        value: `${pendingBacklog}`,
        unit: 'casos',
        threshold: '< 50',
        status: pendingBacklog < 50 ? 'nominal' : pendingBacklog < 150 ? 'degradado' : 'critico',
      }
    );

    propagationChain.push(
      {
        component: 'IA-WATCH (Detección y Triaje)',
        impactLevel: pendingBacklog > 150 ? 'bloqueado' : pendingBacklog > 50 ? 'parcial' : 'estable',
        reason: 'El incremento de falsos positivos y caídas externas satura la verificación humana obligatoria.',
      },
      {
        component: 'Defensa Legal',
        impactLevel: pendingBacklog > 150 ? 'parcial' : 'estable',
        reason: 'Solo alertas con verificación humana y evidencia pasan a expediente jurídico.',
      }
    );

    recommendations.push(
      'Mantener la regla estricta de no escalar coincidencias de IA a denuncia sin revisión humana.',
      'Implementar cacheo de catálogos por marketplace y reintentos exponenciales ante cambios de plataforma.'
    );
  } else if (config.moduleKey === 'legal-defense') {
    const cases = Math.max(3, config.dataVolume);
    const teamCapacityRatio = Math.min(4.5, (cases / 12) * (1 + config.simulatedFailureRatePct / 60));
    const avgDaysPerCase = Math.round(75 * Math.max(1, teamCapacityRatio * 0.75) + config.resourceDelayDays * 1.8);
    const saturationPct = Math.min(100, Math.round(teamCapacityRatio * 34));
    const pendingCases = Math.max(0, Math.round(cases - Math.max(1, 14 / Math.max(1, effectiveLoad * 0.6))));
    const extraBudgetMxn = Math.round(cases * 38000 * (1 + config.budgetReductionPct / 100));
    const complianceRisk = saturationPct > 80 || config.simulatedFailureRatePct > 20 ? 'Alto' : saturationPct > 55 ? 'Medio' : 'Bajo';

    capacityScorePct = Math.max(10, Math.round(100 - saturationPct * 0.75));
    breakingPointSummary =
      saturationPct > 80
        ? `Saturación jurídica (${saturationPct}%): ${cases} expedientes simultáneos rebasan la red MX/EE. UU./UE. Aumentar recursos no garantiza automáticamente sentencias favorables.`
        : `Capacidad jurídica manejable para ${cases} expedientes prioritarios sin perder rigor probatorio.`;

    metrics.push(
      {
        label: 'Saturación del equipo jurídico',
        value: `${saturationPct}`,
        unit: '%',
        threshold: '< 75%',
        status: saturationPct < 75 ? 'nominal' : saturationPct < 90 ? 'degradado' : 'critico',
      },
      {
        label: 'Tiempo promedio por expediente',
        value: `${avgDaysPerCase}`,
        unit: 'días',
        threshold: '< 120 días',
        status: avgDaysPerCase < 120 ? 'nominal' : avgDaysPerCase < 210 ? 'degradado' : 'critico',
      },
      {
        label: 'Recursos jurídicos requeridos',
        value: formatMxn(extraBudgetMxn),
        unit: 'MXN',
        threshold: '<= $350,000',
        status: extraBudgetMxn <= 350000 ? 'nominal' : extraBudgetMxn <= 700000 ? 'degradado' : 'critico',
      },
      {
        label: 'Casos pendientes en cola',
        value: `${pendingCases}`,
        unit: 'expedientes',
        threshold: '<= 8',
        status: pendingCases <= 8 ? 'nominal' : pendingCases <= 20 ? 'degradado' : 'critico',
      },
      {
        label: 'Riesgo de incumplimiento procesal',
        value: complianceRisk,
        unit: 'nivel',
        threshold: 'Bajo',
        status: complianceRisk === 'Bajo' ? 'nominal' : complianceRisk === 'Medio' ? 'degradado' : 'critico',
      }
    );

    propagationChain.push(
      {
        component: 'Defensa Legal (MX · EE. UU. · UE)',
        impactLevel: saturationPct > 85 ? 'bloqueado' : saturationPct > 60 ? 'parcial' : 'estable',
        reason: 'La falta de documentación o sobrecarga jurídica ralentiza retiros y reparaciones.',
      },
      {
        component: 'Meta 2028 (3 casos ganados)',
        impactLevel: saturationPct > 85 ? 'parcial' : 'estable',
        reason: 'Ganar casos depende de prueba, jurisdicción y legitimidad comunitaria, no solo de presupuesto.',
      }
    );

    recommendations.push(
      'Priorizar 3 casos estratégicos con expediente probatorio completo y respaldo de Asamblea antes de escalar volumen.',
      'Separar reclamos administrativos rápidos ante plataformas de litigios jurisdiccionales largos.'
    );
  } else if (config.moduleKey === 'governance') {
    const communities = Math.max(3, Math.round(config.dataVolume / 10));
    const decisionDays = Math.round(14 + communities * 1.8 + config.resourceDelayDays * 1.1 + (config.simulatedFailureRatePct * 0.5));
    const participationPct = Math.max(22, Math.round(92 - config.simulatedFailureRatePct * 1.1 - (effectiveLoad - 1) * 12));
    const pendingDecisions = Math.round((communities * 2.2) * (effectiveLoad * 0.6));
    const authorizedLicenses = Math.max(0, Math.round(pendingDecisions * (participationPct / 140)));
    const consentCompliancePct = participationPct >= 60 ? 100 : Math.max(45, participationPct + 15);

    capacityScorePct = Math.max(15, Math.round((participationPct + consentCompliancePct) / 2 - Math.max(0, decisionDays - 30) * 0.6));
    breakingPointSummary =
      participationPct < 55
        ? `Riesgo de legitimidad: participación cae a ${participationPct}%. El sistema bloquea aprobaciones automáticas para proteger el veto comunitario.`
        : `Procedimiento de consentimiento bilingüe español–zapoteco operando con ${participationPct}% de participación.`;

    metrics.push(
      {
        label: 'Tiempo de toma de decisiones',
        value: `${decisionDays}`,
        unit: 'días',
        threshold: '<= 30 días',
        status: decisionDays <= 30 ? 'nominal' : decisionDays <= 55 ? 'degradado' : 'critico',
      },
      {
        label: 'Participación comunitaria estimada',
        value: `${participationPct}`,
        unit: '%',
        threshold: '>= 65%',
        status: participationPct >= 65 ? 'nominal' : participationPct >= 50 ? 'degradado' : 'critico',
      },
      {
        label: 'Decisiones en deliberación',
        value: `${pendingDecisions}`,
        unit: 'acuerdos',
        threshold: '<= 10',
        status: pendingDecisions <= 10 ? 'nominal' : pendingDecisions <= 25 ? 'degradado' : 'critico',
      },
      {
        label: 'Licencias autorizadas válidas',
        value: `${authorizedLicenses}`,
        unit: 'licencias',
        threshold: 'Con quórum',
        status: participationPct >= 60 ? 'nominal' : 'degradado',
      },
      {
        label: 'Cumplimiento del procedimiento de veto',
        value: `${consentCompliancePct}`,
        unit: '%',
        threshold: '100% obligatorio',
        status: consentCompliancePct === 100 ? 'nominal' : 'critico',
      }
    );

    propagationChain.push(
      {
        component: 'Asamblea Comunitaria y Guardianas',
        impactLevel: participationPct < 50 ? 'bloqueado' : participationPct < 65 ? 'parcial' : 'estable',
        reason: 'Retrasos en asambleas o falta de traducción bilingüe frenan decisiones legítimas.',
      },
      {
        component: 'Licenciamiento y Defensa Legal',
        impactLevel: participationPct < 50 ? 'bloqueado' : 'estable',
        reason: 'Sin consentimiento comunitario explícito se detienen licencias y acciones legales.',
      }
    );

    recommendations.push(
      'Garantizar traducción simultánea español–zapoteco y materiales previos en audio comunitario.',
      'Mantener bloqueo estricto contra aprobaciones automáticas si no hay quórum de Asamblea.'
    );
  } else if (config.moduleKey === 'finance') {
    const fundingAvailabilityPct = Math.max(13.3, 100 - config.budgetReductionPct);
    const availableMxn = Math.round((1042542 * fundingAvailabilityPct) / 100);
    const costInflation = 1 + config.simulatedFailureRatePct / 100;
    const monthlyBurnMxn = Math.round((1042542 / 36) * costInflation);
    const runwayMonths = Math.max(1, Number((availableMxn / Math.max(1, monthlyBurnMxn)).toFixed(1)));
    const deficitMxn = Math.max(0, Math.round(1042542 * costInflation - availableMxn));
    const operationalCapacityPct = Math.min(100, Math.round((availableMxn / (1042542 * costInflation)) * 100));

    capacityScorePct = operationalCapacityPct;
    breakingPointSummary =
      fundingAvailabilityPct <= 25
        ? `Escenario crítico: con ${fundingAvailabilityPct.toFixed(1)}% de financiamiento, el runway cae a ${runwayMonths} meses y se compromete la continuidad de años 2 y 3.`
        : `Con ${fundingAvailabilityPct.toFixed(1)}% de fondeo (${formatMxn(availableMxn)}), la operación cubre ${runwayMonths} meses de los 36 previstos.`;

    metrics.push(
      {
        label: 'Runway financiero estimado',
        value: `${runwayMonths}`,
        unit: 'meses (de 36)',
        threshold: '>= 30 meses',
        status: runwayMonths >= 30 ? 'nominal' : runwayMonths >= 18 ? 'degradado' : 'critico',
      },
      {
        label: 'Déficit frente a plan 2026–2028',
        value: formatMxn(deficitMxn),
        unit: 'MXN',
        threshold: '$0 MXN',
        status: deficitMxn === 0 ? 'nominal' : deficitMxn < 400000 ? 'degradado' : 'critico',
      },
      {
        label: 'Capacidad operativa financiada',
        value: `${operationalCapacityPct}`,
        unit: '%',
        threshold: '>= 80%',
        status: operationalCapacityPct >= 80 ? 'nominal' : operationalCapacityPct >= 50 ? 'degradado' : 'critico',
      },
      {
        label: 'Recursos disponibles simulados',
        value: formatMxn(availableMxn),
        unit: 'MXN',
        threshold: '$1,042,542',
        status: availableMxn >= 850000 ? 'nominal' : availableMxn >= 500000 ? 'degradado' : 'critico',
      },
      {
        label: 'Continuidad de programas (47%)',
        value: operationalCapacityPct >= 55 ? 'Viable parcial' : 'En riesgo alto',
        unit: 'estado',
        threshold: 'Continua',
        status: operationalCapacityPct >= 80 ? 'nominal' : operationalCapacityPct >= 55 ? 'degradado' : 'critico',
      }
    );

    propagationChain.push(
      {
        component: 'Estructura y Operación (53%)',
        impactLevel: operationalCapacityPct < 40 ? 'bloqueado' : operationalCapacityPct < 75 ? 'parcial' : 'estable',
        reason: 'Retrasos en desembolsos obligan a reducir equipo territorial y jurídico.',
      },
      {
        component: 'BORDADO-SAFE + IA-WATCH + Defensa Legal (47%)',
        impactLevel: operationalCapacityPct < 55 ? 'bloqueado' : operationalCapacityPct < 85 ? 'parcial' : 'estable',
        reason: 'La brecha del 86.7% impide escalar talleres (10→20→30) y litigio internacional en años 2 y 3.',
      }
    );

    recommendations.push(
      'Proteger el núcleo de registro y gobernanza comunitaria como piso mínimo operativo ante retrasos de fondeo.',
      'Activar hitos trimestrales de procuración para cerrar la brecha de $903,738 MXN antes del inicio de Año 2.'
    );
  } else {
    // TEST F — PROYECTO INTEGRAL (Propagación de fallos simultáneos)
    const {
      bordadoDown,
      iaWatchDown,
      evidenceInsufficient,
      noCommunityApproval,
      budgetCut50,
    } = config.integralFails;

    const failCount = [
      bordadoDown,
      iaWatchDown,
      evidenceInsufficient,
      noCommunityApproval,
      budgetCut50,
    ].filter(Boolean).length;

    const bordadoStatus: 'estable' | 'parcial' | 'bloqueado' = bordadoDown
      ? 'bloqueado'
      : budgetCut50
        ? 'parcial'
        : 'estable';

    const iaStatus: 'estable' | 'parcial' | 'bloqueado' =
      iaWatchDown || bordadoDown ? 'bloqueado' : budgetCut50 ? 'parcial' : 'estable';

    const legalStatus: 'estable' | 'parcial' | 'bloqueado' =
      noCommunityApproval || evidenceInsufficient || iaWatchDown
        ? 'bloqueado'
        : bordadoDown || budgetCut50
          ? 'parcial'
          : 'estable';

    const governanceStatus: 'estable' | 'parcial' | 'bloqueado' = noCommunityApproval
      ? 'bloqueado'
      : budgetCut50
        ? 'parcial'
        : 'estable';

    const impactStatus: 'estable' | 'parcial' | 'bloqueado' =
      failCount >= 2 || noCommunityApproval || iaWatchDown || evidenceInsufficient
        ? 'bloqueado'
        : failCount === 1
          ? 'parcial'
          : 'estable';

    capacityScorePct = Math.max(5, Math.round(100 - failCount * 19 - (noCommunityApproval ? 15 : 0)));

    propagationChain.push(
      {
        component: '01. BORDADO-SAFE (Registro)',
        impactLevel: bordadoStatus,
        reason: bordadoDown
          ? 'Fallo directo: no existen registros fechados nuevos.'
          : budgetCut50
            ? 'Recorte del 50% limita brigadas de registro (≈250 diseños).'
            : 'Operando como generador de prueba previa.',
      },
      {
        component: '02. IA-WATCH (Vigilancia)',
        impactLevel: iaStatus,
        reason: iaWatchDown
          ? 'IA-WATCH detenido: el repositorio de BORDADO-SAFE se convierte en archivo muerto.'
          : bordadoDown
            ? 'Sin nuevos diseños registrados cae la cobertura de detección.'
            : 'Vigilancia activa en marketplaces.',
      },
      {
        component: '03. Gobernanza Comunitaria (Base)',
        impactLevel: governanceStatus,
        reason: noCommunityApproval
          ? 'Sin aprobación de Asamblea se activa veto obligatorio: ningún caso o licencia puede avanzar.'
          : 'Asamblea y 20 guardianas sostienen la legitimidad.',
      },
      {
        component: '04. Defensa Legal (MX · EE. UU. · UE)',
        impactLevel: legalStatus,
        reason: noCommunityApproval
          ? 'Litigio bloqueado por falta de legitimidad comunitaria.'
          : evidenceInsufficient
            ? 'IA detecta copias pero sin evidencia fechada suficiente los reclamos son rechazados.'
            : iaWatchDown
              ? 'Sin alertas verificadas no ingresan expedientes nuevos.'
              : 'Pipeline jurídico operativo.',
      },
      {
        component: '05. Impacto 2028 (−30% plagio / +25% ingreso)',
        impactLevel: impactStatus,
        reason:
          impactStatus === 'bloqueado'
            ? 'Cadena causal rota: los eslabones dependientes impiden reducir el plagio o sostener el precio artesanal.'
            : impactStatus === 'parcial'
              ? 'Avance parcial insuficiente para cumplir las metas completas de 2028.'
              : 'Cadena íntegra hacia patrimonio vivo.',
      }
    );

    breakingPointSummary =
      failCount === 0
        ? 'Todos los eslabones de la Teoría del Cambio activos en simulación base.'
        : `Propagación detectada (${failCount} fallas simultáneas): el sistema pierde ${100 - capacityScorePct}% de efectividad causal.`;

    metrics.push(
      {
        label: 'Integridad de la cadena causal',
        value: `${capacityScorePct}`,
        unit: '%',
        threshold: '>= 85%',
        status: capacityScorePct >= 85 ? 'nominal' : capacityScorePct >= 55 ? 'degradado' : 'critico',
      },
      {
        label: 'Componentes bloqueados por cascada',
        value: `${propagationChain.filter((p) => p.impactLevel === 'bloqueado').length}`,
        unit: 'de 5',
        threshold: '0',
        status:
          propagationChain.filter((p) => p.impactLevel === 'bloqueado').length === 0
            ? 'nominal'
            : 'critico',
      },
      {
        label: 'Actividades sostenibles ante escenario',
        value: budgetCut50 ? 'Registro base + Asamblea' : noCommunityApproval ? 'Solo monitoreo pasivo' : 'Cadena completa',
        unit: 'alcance',
        threshold: 'Cadena completa',
        status: failCount === 0 ? 'nominal' : failCount === 1 ? 'degradado' : 'critico',
      }
    );

    if (iaWatchDown) {
      recommendations.push('Si BORDADO-SAFE funciona pero IA-WATCH falla, priorizar auditorías manuales semanales en plataformas clave mientras se restaura el motor.');
    }
    if (evidenceInsufficient) {
      recommendations.push('Reforzar checklist obligatorio en BORDADO-SAFE (foto alta resolución + sello temporal + acta) antes de marcar un diseño como listo.');
    }
    if (noCommunityApproval) {
      recommendations.push('Respetar el bloqueo: reabrir sesión bilingüe de Asamblea Comunitaria antes de continuar cualquier gestión jurídica.');
    }
    if (budgetCut50) {
      recommendations.push('Con 50% de financiamiento, concentrar recursos en 250 diseños prioritarios, 10–12 guardianas y defensa administrativa en México.');
    }
    if (recommendations.length === 0) {
      recommendations.push('Activa una o más fallas simultáneas para observar la propagación entre módulos.');
    }
  }

  return {
    id,
    runAtIso: nowIso,
    config,
    isLocalSimulation: true,
    disclaimer:
      'SIMULACIÓN LOCAL: Resultados calculados mediante modelo determinístico de estrés sobre metas 2026–2028. Las pruebas reales de carga en Cloudflare requieren entornos autorizados.',
    metrics,
    capacityScorePct,
    breakingPointSummary,
    propagationChain,
    recommendations,
  };
}

export function evaluateWhatIfScenario(params: WhatIfParams) {
  const fundingFactor = Math.min(1.1, params.fundingPct / 100);
  const designFactor = Math.min(1.15, params.designsRegistered / 500);
  const guardianasFactor = Math.min(1.1, params.activeGuardianas / 20);
  const platformPenalty = Math.max(0.45, 1 - Math.max(0, params.platformResponseDays - 10) * 0.012);
  const legalPenalty = Math.max(0.4, 1 - params.legalDelayMonths * 0.05);
  const pressureFactor = Math.max(0.45, 1 / params.plagiarismPressureMultiplier);

  const expectedPlagiarismReductionPct = Number(
    (30 * fundingFactor * designFactor * platformPenalty * pressureFactor).toFixed(1)
  );
  const expectedIncomeIncreasePct = Number(
    (25 * fundingFactor * guardianasFactor * legalPenalty * (0.5 + 0.5 * designFactor)).toFixed(1)
  );
  const expectedCasesWon = Math.min(
    5,
    Math.max(0, Math.round(3 * fundingFactor * guardianasFactor * legalPenalty * platformPenalty))
  );

  const bottlenecks: string[] = [];
  if (params.fundingPct < 75) {
    bottlenecks.push(`Brecha financiera: con ${params.fundingPct}% de financiamiento no se cubren los años 2 y 3 completos.`);
  }
  if (params.designsRegistered < 350) {
    bottlenecks.push(`Cobertura probatoria insuficiente (${params.designsRegistered}/500 diseños).`);
  }
  if (params.activeGuardianas < 15) {
    bottlenecks.push(`Gobernanza tensionada: ${params.activeGuardianas}/20 guardianas reduce cobertura bilingüe y quórum.`);
  }
  if (params.platformResponseDays > 20) {
    bottlenecks.push(`Demora de marketplaces (${params.platformResponseDays} días) permite ventas de copias antes del retiro.`);
  }
  if (params.legalDelayMonths > 4) {
    bottlenecks.push(`Retraso jurídico (+${params.legalDelayMonths} meses) posterga precedentes y reparaciones.`);
  }

  return {
    expectedPlagiarismReductionPct,
    expectedIncomeIncreasePct,
    expectedCasesWon,
    bottlenecks,
    affectedComponents: [
      params.designsRegistered < 500 ? 'BORDADO-SAFE' : null,
      params.platformResponseDays > 15 || params.plagiarismPressureMultiplier > 1.2 ? 'IA-WATCH' : null,
      params.legalDelayMonths > 2 ? 'Defensa Legal' : null,
      params.activeGuardianas < 20 ? 'Gobernanza Comunitaria' : null,
      params.fundingPct < 100 ? 'Finanzas 2026–2028' : null,
    ].filter(Boolean) as string[],
    additionalNeeds:
      params.fundingPct < 100
        ? `Procurar ${formatMxn(Math.round((1042542 * (100 - params.fundingPct)) / 100))} adicionales para cerrar la brecha.`
        : 'Presupuesto cubierto; enfocar capacidad en validación comunitaria y cumplimiento de plazos legales.',
  };
}
