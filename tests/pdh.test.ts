import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_DATASET } from '../src/data/pdfTruth';
import {
  computeFinancialSummary,
  computeOperationalMetrics,
  evaluateWhatIfScenario,
  runStressSimulation,
} from '../src/utils/calculations';

test('Financial summary preserves exact PDF 2026-2028 budget and Nov-2026 snapshot', () => {
  const fin = computeFinancialSummary(INITIAL_DATASET);
  assert.equal(fin.total, 1042542);
  assert.equal(fin.confirmed, 138804);
  assert.equal(fin.pending, 903738);
  assert.equal(Number(fin.confirmedPct.toFixed(1)), 13.3);
  assert.equal(Number(fin.pendingPct.toFixed(1)), 86.7);
  assert.equal(INITIAL_DATASET.finance.historicalSnapshotNov2026.receivedMxn, 0);
  assert.equal(INITIAL_DATASET.finance.historicalSnapshotNov2026.exercisedMxn, 0);
  assert.equal(INITIAL_DATASET.finance.historicalSnapshotNov2026.reportedActivityProgressPct, 6.1);
});

test('Operational metrics keep real vs test designs and non-invented baselines separate', () => {
  const ops = computeOperationalMetrics(INITIAL_DATASET);
  assert.equal(ops.designs.realCount, 0);
  assert.equal(ops.designs.testCount, 3);
  assert.equal(ops.designs.target, 500);
  assert.equal(ops.legal.wonCases, 0);
  assert.equal(ops.legal.targetWon, 3);

  const plagiarismInd = INITIAL_DATASET.indicators.find((i) => i.id === 'ind-plagio');
  const incomeInd = INITIAL_DATASET.indicators.find((i) => i.id === 'ind-ingreso');
  assert.equal(plagiarismInd?.baselineStatus, 'linea_base_pendiente');
  assert.equal(incomeInd?.baselineStatus, 'linea_base_pendiente');
});

test('Stress Testing Lab Test F blocks Legal Defense and Impact when Community Approval fails', () => {
  const result = runStressSimulation({
    moduleKey: 'integral',
    methodology: 'scenario_simulation',
    preset: 'Crítico',
    dataVolume: 1,
    concurrentUsers: 50,
    durationMinutes: 15,
    intensityPercent: 80,
    requestsPerSecond: 40,
    simulatedFailureRatePct: 10,
    resourceDelayDays: 0,
    budgetReductionPct: 0,
    integralFails: {
      bordadoDown: false,
      iaWatchDown: false,
      evidenceInsufficient: false,
      noCommunityApproval: true,
      budgetCut50: false,
    },
  });

  assert.equal(result.isLocalSimulation, true);
  const govNode = result.propagationChain.find((n) => n.component.includes('Gobernanza'));
  const legalNode = result.propagationChain.find((n) => n.component.includes('Defensa Legal'));
  assert.equal(govNode?.impactLevel, 'bloqueado');
  assert.equal(legalNode?.impactLevel, 'bloqueado');
});

test('What-If scenario detects bottlenecks when funding is 50% and designs are 250', () => {
  const outcome = evaluateWhatIfScenario({
    fundingPct: 50,
    designsRegistered: 250,
    plagiarismPressureMultiplier: 1.5,
    platformResponseDays: 30,
    activeGuardianas: 10,
    legalDelayMonths: 6,
  });

  assert.ok(outcome.expectedPlagiarismReductionPct < 30);
  assert.ok(outcome.expectedIncomeIncreasePct < 25);
  assert.ok(outcome.bottlenecks.length >= 4);
  assert.ok(outcome.affectedComponents.includes('BORDADO-SAFE'));
  assert.ok(outcome.affectedComponents.includes('Gobernanza Comunitaria'));
});
