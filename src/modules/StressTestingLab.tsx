import React, { useState } from 'react';
import {
  AlertTriangle,
  FlaskConical,
  GitMerge,
  Play,
  Sliders,
} from 'lucide-react';
import { useProjectStore } from '../hooks/useProjectStore';
import { pdhApi } from '../services/api';
import {
  evaluateWhatIfScenario,
  runStressSimulation,
} from '../utils/calculations';
import type {
  StressModuleKey,
  StressTestConfig,
  StressTestResult,
  TestIntensityPreset,
  TestMethodology,
  WhatIfParams,
} from '../types/pdh';

const MODULE_TESTS: Array<{
  key: StressModuleKey;
  code: string;
  title: string;
  volumes: number[];
  volumeLabel: string;
}> = [
  {
    key: 'bordado-safe',
    code: 'TEST A',
    title: 'BORDADO-SAFE',
    volumes: [500, 1000, 5000, 10000],
    volumeLabel: 'Registros simulados',
  },
  {
    key: 'ia-watch',
    code: 'TEST B',
    title: 'IA-WATCH',
    volumes: [100, 500, 1000, 10000],
    volumeLabel: 'Diseños monitoreados',
  },
  {
    key: 'legal-defense',
    code: 'TEST C',
    title: 'Defensa Legal',
    volumes: [3, 10, 30, 100],
    volumeLabel: 'Expedientes jurídicos',
  },
  {
    key: 'governance',
    code: 'TEST D',
    title: 'Gobernanza',
    volumes: [30, 60, 120, 250],
    volumeLabel: 'Decisiones / comunidades',
  },
  {
    key: 'finance',
    code: 'TEST E',
    title: 'Finanzas',
    volumes: [100, 75, 50, 25],
    volumeLabel: 'Disponibilidad fondeo (%)',
  },
  {
    key: 'integral',
    code: 'TEST F',
    title: 'Proyecto Integral',
    volumes: [1, 2, 3, 5],
    volumeLabel: 'Fallas simultáneas',
  },
];

const METHODOLOGY_INFO: Record<
  TestMethodology,
  { label: string; description: string }
> = {
  stress_testing: {
    label: '1. Stress Testing',
    description:
      'Evalúa la capacidad máxima de resistencia antes de degradación o fallo operativo.',
  },
  load_testing: {
    label: '2. Load Testing',
    description:
      'Evalúa el comportamiento del componente bajo carga esperada de operación.',
  },
  scenario_simulation: {
    label: '3. Scenario Simulation',
    description:
      'Evalúa escenarios sociales, financieros, comunitarios y de propagación causal.',
  },
};

const PRESET_DEFAULTS: Record<
  TestIntensityPreset,
  {
    concurrentUsers: number;
    intensityPercent: number;
    requestsPerSecond: number;
    simulatedFailureRatePct: number;
    resourceDelayDays: number;
  }
> = {
  Normal: {
    concurrentUsers: 25,
    intensityPercent: 45,
    requestsPerSecond: 30,
    simulatedFailureRatePct: 2,
    resourceDelayDays: 0,
  },
  Alto: {
    concurrentUsers: 90,
    intensityPercent: 70,
    requestsPerSecond: 75,
    simulatedFailureRatePct: 8,
    resourceDelayDays: 10,
  },
  Crítico: {
    concurrentUsers: 180,
    intensityPercent: 90,
    requestsPerSecond: 140,
    simulatedFailureRatePct: 18,
    resourceDelayDays: 25,
  },
  Extremo: {
    concurrentUsers: 320,
    intensityPercent: 100,
    requestsPerSecond: 240,
    simulatedFailureRatePct: 30,
    resourceDelayDays: 45,
  },
};

export const StressTestingLab: React.FC = () => {
  const { dataset, role, applyDataset, notifyError } = useProjectStore();
  const isExposureMode = role === 'Consulta ejecutiva';
  const [activeTab, setActiveTab] = useState<'lab' | 'whatif'>('lab');

  const [config, setConfig] = useState<StressTestConfig>({
    moduleKey: 'bordado-safe',
    methodology: 'stress_testing',
    preset: 'Normal',
    dataVolume: 500,
    concurrentUsers: 25,
    durationMinutes: 15,
    intensityPercent: 45,
    requestsPerSecond: 30,
    simulatedFailureRatePct: 2,
    resourceDelayDays: 0,
    budgetReductionPct: 0,
    integralFails: {
      bordadoDown: false,
      iaWatchDown: true,
      evidenceInsufficient: false,
      noCommunityApproval: false,
      budgetCut50: false,
    },
  });

  const [latestResult, setLatestResult] = useState<StressTestResult>(() =>
    runStressSimulation({
      moduleKey: 'bordado-safe',
      methodology: 'stress_testing',
      preset: 'Normal',
      dataVolume: 500,
      concurrentUsers: 25,
      durationMinutes: 15,
      intensityPercent: 45,
      requestsPerSecond: 30,
      simulatedFailureRatePct: 2,
      resourceDelayDays: 0,
      budgetReductionPct: 0,
      integralFails: {
        bordadoDown: false,
        iaWatchDown: true,
        evidenceInsufficient: false,
        noCommunityApproval: false,
        budgetCut50: false,
      },
    })
  );

  // What-If state
  const [whatIf, setWhatIf] = useState<WhatIfParams>({
    fundingPct: 50,
    designsRegistered: 250,
    plagiarismPressureMultiplier: 1.4,
    platformResponseDays: 25,
    activeGuardianas: 10,
    legalDelayMonths: 4,
  });

  const currentModuleMeta =
    MODULE_TESTS.find((m) => m.key === config.moduleKey) || MODULE_TESTS[0];

  const applyPreset = (preset: TestIntensityPreset) => {
    const p = PRESET_DEFAULTS[preset];
    setConfig((prev) => ({
      ...prev,
      preset,
      concurrentUsers: p.concurrentUsers,
      intensityPercent: p.intensityPercent,
      requestsPerSecond: p.requestsPerSecond,
      simulatedFailureRatePct: p.simulatedFailureRatePct,
      resourceDelayDays: p.resourceDelayDays,
    }));
  };

  const handleRunSimulation = async () => {
    const result = runStressSimulation(config);
    setLatestResult(result);
    try {
      const res = await pdhApi.saveStressRun(role, result);
      applyDataset(
        res.dataset,
        `Simulación ${config.preset} ejecutada y registrada en bitácora.`
      );
    } catch (err) {
      notifyError(
        err instanceof Error ? err.message : 'Simulación local ejecutada (sin persistencia).'
      );
    }
  };

  // Comparison Base vs Optimista vs Pesimista
  const scenarioCurrent = evaluateWhatIfScenario(whatIf);
  const scenarioBase = evaluateWhatIfScenario({
    fundingPct: 100,
    designsRegistered: 500,
    plagiarismPressureMultiplier: 1.0,
    platformResponseDays: 10,
    activeGuardianas: 20,
    legalDelayMonths: 0,
  });
  const scenarioOptimistic = evaluateWhatIfScenario({
    fundingPct: 100,
    designsRegistered: 550,
    plagiarismPressureMultiplier: 0.9,
    platformResponseDays: 6,
    activeGuardianas: 22,
    legalDelayMonths: 0,
  });
  const scenarioPessimistic = evaluateWhatIfScenario({
    fundingPct: 25,
    designsRegistered: 180,
    plagiarismPressureMultiplier: 1.8,
    platformResponseDays: 40,
    activeGuardianas: 8,
    legalDelayMonths: 8,
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-[#2C0922] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#E85D3F] flex items-center gap-2">
            <FlaskConical className="w-4 h-4" />
            <span>12 · Módulo prioritario — Stress Testing Lab & What-If</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold">
            Laboratorio de pruebas de estrés, capacidad y propagación de fallos
          </h1>
          <p className="text-sm text-white/85">
            Evalúa resistencia funcional, operativa, financiera y tecnológica por componente e integralmente. Las simulaciones locales se distinguen explícitamente de pruebas reales de carga en producción.
          </p>
        </div>

        <div className="flex items-center bg-white/10 p-1 border border-white/15 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('lab')}
            className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
              activeTab === 'lab'
                ? 'bg-[#E85D3F] text-white'
                : 'text-white/80 hover:text-white'
            }`}
          >
            Pruebas A–F (Stress / Load)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('whatif')}
            className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
              activeTab === 'whatif'
                ? 'bg-[#E85D3F] text-white'
                : 'text-white/80 hover:text-white'
            }`}
          >
            Escenarios WHAT-IF
          </button>
        </div>
      </div>

      {activeTab === 'lab' ? (
        <div className="space-y-6">
          {/* Methodology Separator */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(Object.keys(METHODOLOGY_INFO) as TestMethodology[]).map((mKey) => {
              const active = config.methodology === mKey;
              return (
                <button
                  key={mKey}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, methodology: mKey }))}
                  className={`text-left p-4 border transition-colors ${
                    active
                      ? 'bg-[#FAF7F2] border-[#4A153B]'
                      : 'bg-white border-[#E5DDD2] hover:border-[#8E1747]/50'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#4A153B]">
                    {METHODOLOGY_INFO[mKey].label}
                  </div>
                  <p className="text-xs text-[#524B50] mt-1">
                    {METHODOLOGY_INFO[mKey].description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Module Selector Tabs (Test A - F) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {MODULE_TESTS.map((m) => {
              const selected = config.moduleKey === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      moduleKey: m.key,
                      dataVolume: m.volumes[0],
                      budgetReductionPct: m.key === 'finance' ? 25 : prev.budgetReductionPct,
                    }))
                  }
                  className={`p-3 text-left border transition-colors ${
                    selected
                      ? 'bg-[#4A153B] text-white border-[#4A153B]'
                      : 'bg-white text-[#1E1B1E] border-[#E5DDD2] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <div
                    className={`font-mono text-[10px] ${
                      selected ? 'text-[#E85D3F]' : 'text-[#8E1747]'
                    }`}
                  >
                    {m.code}
                  </div>
                  <div className="text-xs font-semibold mt-0.5 truncate">
                    {m.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Configurator + Results */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Config Panel (Hidden in Consulta ejecutiva) */}
            {!isExposureMode && (
            <div className="lg:col-span-5 bg-white border border-[#E5DDD2] p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B1E]">
                  <Sliders className="w-4 h-4 text-[#8E1747]" />
                  <span>Configuración · {currentModuleMeta.title}</span>
                </div>
                <span className="text-[11px] font-mono text-[#B83B20]">
                  Simulación local
                </span>
              </div>

              {/* Presets */}
              <div>
                <div className="text-xs font-medium text-[#524B50] mb-1.5">
                  Escenario de intensidad
                </div>
                <div className="grid grid-cols-4 gap-1 bg-[#FAF7F2] border border-[#E5DDD2] p-0.5">
                  {(['Normal', 'Alto', 'Crítico', 'Extremo'] as TestIntensityPreset[]).map(
                    (preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`py-1.5 text-xs font-medium ${
                          config.preset === preset
                            ? 'bg-[#8E1747] text-white'
                            : 'text-[#524B50]'
                        }`}
                      >
                        {preset}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Volume quick buttons */}
              <div>
                <div className="text-xs font-medium text-[#524B50] mb-1.5">
                  {currentModuleMeta.volumeLabel}
                </div>
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {currentModuleMeta.volumes.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          dataVolume: v,
                          budgetReductionPct:
                            config.moduleKey === 'finance' ? 100 - v : prev.budgetReductionPct,
                        }))
                      }
                      className={`py-1.5 text-xs font-mono border ${
                        config.dataVolume === v
                          ? 'border-[#4A153B] bg-[#FAF7F2] font-semibold text-[#4A153B]'
                          : 'border-[#E5DDD2] text-[#524B50]'
                      }`}
                    >
                      {config.moduleKey === 'finance' ? `${v}%` : v.toLocaleString('es-MX')}
                    </button>
                  ))}
                </div>
              </div>

              {config.moduleKey === 'integral' ? (
                <div className="space-y-2 text-xs border border-[#E5DDD2] bg-[#FAF7F2] p-3.5">
                  <div className="font-semibold text-[#1E1B1E] mb-1">
                    Activar fallas simultáneas (Test F)
                  </div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.integralFails.bordadoDown}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          integralFails: { ...p.integralFails, bordadoDown: e.target.checked },
                        }))
                      }
                    />
                    <span>BORDADO-SAFE interrumpido (sin registros)</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.integralFails.iaWatchDown}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          integralFails: { ...p.integralFails, iaWatchDown: e.target.checked },
                        }))
                      }
                    />
                    <span>BORDADO-SAFE opera, pero IA-WATCH no detecta</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.integralFails.evidenceInsufficient}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          integralFails: {
                            ...p.integralFails,
                            evidenceInsufficient: e.target.checked,
                          },
                        }))
                      }
                    />
                    <span>IA-WATCH detecta, pero evidencia es insuficiente</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.integralFails.noCommunityApproval}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          integralFails: {
                            ...p.integralFails,
                            noCommunityApproval: e.target.checked,
                          },
                        }))
                      }
                    />
                    <span>Defensa Legal opera sin aprobación comunitaria</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.integralFails.budgetCut50}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          integralFails: { ...p.integralFails, budgetCut50: e.target.checked },
                        }))
                      }
                    />
                    <span>Financiamiento cae al 50%</span>
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[#524B50] mb-1">
                      Usuarios concurrentes
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={2000}
                      value={config.concurrentUsers}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, concurrentUsers: Number(e.target.value) }))
                      }
                      className="w-full border border-[#D8CCBC] px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#524B50] mb-1">
                      Duración (min)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={240}
                      value={config.durationMinutes}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, durationMinutes: Number(e.target.value) }))
                      }
                      className="w-full border border-[#D8CCBC] px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#524B50] mb-1">
                      Intensidad (%)
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={config.intensityPercent}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, intensityPercent: Number(e.target.value) }))
                      }
                      className="w-full border border-[#D8CCBC] px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#524B50] mb-1">
                      Frecuencia (req/s)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      value={config.requestsPerSecond}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, requestsPerSecond: Number(e.target.value) }))
                      }
                      className="w-full border border-[#D8CCBC] px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#524B50] mb-1">
                      Fallos simulados (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={80}
                      value={config.simulatedFailureRatePct}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          simulatedFailureRatePct: Number(e.target.value),
                        }))
                      }
                      className="w-full border border-[#D8CCBC] px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#524B50] mb-1">
                      Retraso recursos (días)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={180}
                      value={config.resourceDelayDays}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, resourceDelayDays: Number(e.target.value) }))
                      }
                      className="w-full border border-[#D8CCBC] px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[#524B50] mb-1">
                      Reducción presupuestal simulada: {config.budgetReductionPct}%
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={85}
                      value={config.budgetReductionPct}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, budgetReductionPct: Number(e.target.value) }))
                      }
                      className="w-full accent-[#8E1747]"
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleRunSimulation}
                className="w-full py-2.5 px-4 bg-[#4A153B] text-white text-xs font-medium hover:bg-[#8E1747] flex items-center justify-center gap-2"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Ejecutar simulación de prueba</span>
              </button>
            </div>
            )}

            {/* Results & Propagation Graph */}
            <div className={`${isExposureMode ? 'lg:col-span-12' : 'lg:col-span-7'} space-y-6`}>
              <div className="bg-white border border-[#E5DDD2] p-6 space-y-5">
                <div className="bg-[#FFFBEB] border border-[#FDE68A] p-3 text-xs text-[#92400E] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{latestResult.disclaimer}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-[#8E1747]">
                      Resultado de {METHODOLOGY_INFO[latestResult.config.methodology].label} · Preset {latestResult.config.preset}
                    </div>
                    <h2 className="font-serif text-xl font-semibold text-[#1E1B1E] mt-0.5">
                      {latestResult.breakingPointSummary}
                    </h2>
                  </div>
                  <div className="font-mono tabular-nums text-right shrink-0">
                    <div className="text-[11px] text-[#6B6369]">Resistencia operativa</div>
                    <div className="text-2xl font-semibold text-[#4A153B]">
                      {latestResult.capacityScorePct}%
                    </div>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {latestResult.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="border border-[#E5DDD2] bg-[#FAF7F2] p-3.5 space-y-1"
                    >
                      <div className="text-[11px] text-[#524B50]">{m.label}</div>
                      <div className="font-mono tabular-nums text-lg font-semibold text-[#1E1B1E]">
                        {m.value}{' '}
                        <span className="text-xs font-normal text-[#6B6369]">{m.unit}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#E5DDD2]">
                        <span className="text-[#6B6369]">Umbral: {m.threshold}</span>
                        <span
                          className={`font-semibold ${
                            m.status === 'nominal'
                              ? 'text-[#166534]'
                              : m.status === 'degradado'
                                ? 'text-[#92400E]'
                                : 'text-[#991B1B]'
                          }`}
                        >
                          {m.status === 'nominal'
                            ? 'Nominal'
                            : m.status === 'degradado'
                              ? 'Degradado'
                              : 'Crítico'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Dependency & Failure Propagation Graph */}
                <div className="pt-2 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1B1E]">
                    <GitMerge className="w-4 h-4 text-[#8E1747]" />
                    <span>Grafo de dependencias y propagación de fallos</span>
                  </div>
                  <div className="space-y-2">
                    {latestResult.propagationChain.map((node, idx) => (
                      <div
                        key={node.component}
                        className={`p-3 border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                          node.impactLevel === 'bloqueado'
                            ? 'bg-[#FEF2F2] border-[#FECACA]'
                            : node.impactLevel === 'parcial'
                              ? 'bg-[#FFFBEB] border-[#FDE68A]'
                              : 'bg-[#F0FDF4] border-[#BBF7D0]'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-[#1E1B1E]">
                            {idx + 1}. {node.component}
                          </div>
                          <div className="text-[#524B50] mt-0.5">{node.reason}</div>
                        </div>
                        <span
                          className={`font-mono font-semibold shrink-0 ${
                            node.impactLevel === 'bloqueado'
                              ? 'text-[#991B1B]'
                              : node.impactLevel === 'parcial'
                                ? 'text-[#92400E]'
                                : 'text-[#166534]'
                          }`}
                        >
                          {node.impactLevel.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                <div className="pt-2 border-t border-[#F0E9DF] text-xs space-y-1.5">
                  <div className="font-semibold text-[#1E1B1E]">
                    Recomendaciones técnicas y operativas
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-[#524B50]">
                    {latestResult.recommendations.map((rec) => (
                      <li key={rec}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Execution History */}
              <div className="bg-white border border-[#E5DDD2] p-5">
                <div className="text-xs font-semibold text-[#1E1B1E] mb-3">
                  Historial reciente de ejecuciones simuladas ({dataset.stressRuns.length})
                </div>
                {dataset.stressRuns.length === 0 ? (
                  <p className="text-xs text-[#6B6369]">
                    Ejecuta una prueba para guardarla en el historial auditable y exportarla en Reports & Analytics.
                  </p>
                ) : (
                  <div className="space-y-1.5 text-xs">
                    {dataset.stressRuns.slice(0, 5).map((run) => (
                      <div
                        key={run.id}
                        className="flex items-center justify-between py-1.5 border-b border-[#F0E9DF]"
                      >
                        <span>
                          <strong>{run.config.moduleKey}</strong> · {run.config.methodology} · {run.config.preset}
                        </span>
                        <span className="font-mono font-semibold text-[#4A153B]">
                          {run.capacityScorePct}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* WHAT-IF SCENARIOS & COMPARISON */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {!isExposureMode && (
            <div className="lg:col-span-5 bg-white border border-[#E5DDD2] p-6 space-y-4">
              <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
                Variables de escenario WHAT-IF
              </h2>
              <p className="text-xs text-[#6B6369]">
                Ajusta los supuestos para evaluar el impacto directo sobre las metas 2028 y detectar cuellos de botella.
              </p>

              {/* Quick Question Presets from Prompt */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setWhatIf({
                      fundingPct: 50,
                      designsRegistered: 500,
                      plagiarismPressureMultiplier: 1.0,
                      platformResponseDays: 12,
                      activeGuardianas: 20,
                      legalDelayMonths: 2,
                    })
                  }
                  className="px-2.5 py-1 text-[11px] border border-[#E5DDD2] bg-[#FAF7F2] hover:border-[#8E1747]"
                >
                  50% financiamiento
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setWhatIf((p) => ({ ...p, designsRegistered: 250 }))
                  }
                  className="px-2.5 py-1 text-[11px] border border-[#E5DDD2] bg-[#FAF7F2] hover:border-[#8E1747]"
                >
                  250 diseños vs 500
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setWhatIf((p) => ({ ...p, activeGuardianas: 10 }))
                  }
                  className="px-2.5 py-1 text-[11px] border border-[#E5DDD2] bg-[#FAF7F2] hover:border-[#8E1747]"
                >
                  Solo 10 guardianas
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setWhatIf((p) => ({
                      ...p,
                      plagiarismPressureMultiplier: 1.7,
                      platformResponseDays: 35,
                    }))
                  }
                  className="px-2.5 py-1 text-[11px] border border-[#E5DDD2] bg-[#FAF7F2] hover:border-[#8E1747]"
                >
                  Más plagios y plataformas lentas
                </button>
              </div>

              <div className="space-y-3 text-xs pt-2">
                <div>
                  <label className="flex justify-between font-medium text-[#524B50]">
                    <span>Financiamiento procurado</span>
                    <span className="font-mono text-[#4A153B]">{whatIf.fundingPct}%</span>
                  </label>
                  <input
                    type="range"
                    min={13}
                    max={110}
                    value={whatIf.fundingPct}
                    onChange={(e) =>
                      setWhatIf((p) => ({ ...p, fundingPct: Number(e.target.value) }))
                    }
                    className="w-full accent-[#8E1747]"
                  />
                </div>
                <div>
                  <label className="flex justify-between font-medium text-[#524B50]">
                    <span>Diseños registrados (Meta 500)</span>
                    <span className="font-mono text-[#4A153B]">{whatIf.designsRegistered}</span>
                  </label>
                  <input
                    type="range"
                    min={50}
                    max={600}
                    step={10}
                    value={whatIf.designsRegistered}
                    onChange={(e) =>
                      setWhatIf((p) => ({ ...p, designsRegistered: Number(e.target.value) }))
                    }
                    className="w-full accent-[#8E1747]"
                  />
                </div>
                <div>
                  <label className="flex justify-between font-medium text-[#524B50]">
                    <span>Guardianas activas (Meta 20)</span>
                    <span className="font-mono text-[#4A153B]">{whatIf.activeGuardianas}</span>
                  </label>
                  <input
                    type="range"
                    min={4}
                    max={25}
                    value={whatIf.activeGuardianas}
                    onChange={(e) =>
                      setWhatIf((p) => ({ ...p, activeGuardianas: Number(e.target.value) }))
                    }
                    className="w-full accent-[#8E1747]"
                  />
                </div>
                <div>
                  <label className="flex justify-between font-medium text-[#524B50]">
                    <span>Tiempo de respuesta de plataformas</span>
                    <span className="font-mono text-[#4A153B]">{whatIf.platformResponseDays} días</span>
                  </label>
                  <input
                    type="range"
                    min={3}
                    max={60}
                    value={whatIf.platformResponseDays}
                    onChange={(e) =>
                      setWhatIf((p) => ({ ...p, platformResponseDays: Number(e.target.value) }))
                    }
                    className="w-full accent-[#8E1747]"
                  />
                </div>
                <div>
                  <label className="flex justify-between font-medium text-[#524B50]">
                    <span>Retraso en defensa legal</span>
                    <span className="font-mono text-[#4A153B]">+{whatIf.legalDelayMonths} meses</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    value={whatIf.legalDelayMonths}
                    onChange={(e) =>
                      setWhatIf((p) => ({ ...p, legalDelayMonths: Number(e.target.value) }))
                    }
                    className="w-full accent-[#8E1747]"
                  />
                </div>
                <div>
                  <label className="flex justify-between font-medium text-[#524B50]">
                    <span>Presión de plagio por IA</span>
                    <span className="font-mono text-[#4A153B]">{whatIf.plagiarismPressureMultiplier.toFixed(1)}×</span>
                  </label>
                  <input
                    type="range"
                    min={0.8}
                    max={2.2}
                    step={0.1}
                    value={whatIf.plagiarismPressureMultiplier}
                    onChange={(e) =>
                      setWhatIf((p) => ({
                        ...p,
                        plagiarismPressureMultiplier: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#8E1747]"
                  />
                </div>
              </div>
            </div>
            )}

            <div className={`${isExposureMode ? 'lg:col-span-12' : 'lg:col-span-7'} space-y-6`}>
              {/* Comparison Table: Simulado Actual vs Base vs Optimista vs Pesimista */}
              <div className="bg-white border border-[#E5DDD2] p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
                  Comparativa: Escenario actual vs Base, Optimista y Pesimista
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DDD2] text-[#6B6369]">
                        <th className="py-2 pr-3 font-semibold">Indicador 2028</th>
                        <th className="py-2 pr-3 font-semibold text-[#8E1747]">Tu simulación</th>
                        <th className="py-2 pr-3 font-semibold">Base (PDF)</th>
                        <th className="py-2 pr-3 font-semibold">Optimista</th>
                        <th className="py-2 font-semibold">Pesimista</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0E9DF] font-mono tabular-nums">
                      <tr>
                        <td className="py-3 pr-3 font-sans font-medium text-[#1E1B1E]">
                          Reducción plagio digital (Meta 30%)
                        </td>
                        <td className="py-3 pr-3 font-semibold text-[#8E1747]">
                          −{scenarioCurrent.expectedPlagiarismReductionPct}%
                        </td>
                        <td className="py-3 pr-3">−{scenarioBase.expectedPlagiarismReductionPct}%</td>
                        <td className="py-3 pr-3 text-[#166534]">
                          −{scenarioOptimistic.expectedPlagiarismReductionPct}%
                        </td>
                        <td className="py-3 text-[#991B1B]">
                          −{scenarioPessimistic.expectedPlagiarismReductionPct}%
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-3 font-sans font-medium text-[#1E1B1E]">
                          Incremento ingreso/taller (Meta +25%)
                        </td>
                        <td className="py-3 pr-3 font-semibold text-[#8E1747]">
                          +{scenarioCurrent.expectedIncomeIncreasePct}%
                        </td>
                        <td className="py-3 pr-3">+{scenarioBase.expectedIncomeIncreasePct}%</td>
                        <td className="py-3 pr-3 text-[#166534]">
                          +{scenarioOptimistic.expectedIncomeIncreasePct}%
                        </td>
                        <td className="py-3 text-[#991B1B]">
                          +{scenarioPessimistic.expectedIncomeIncreasePct}%
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-3 font-sans font-medium text-[#1E1B1E]">
                          Casos ganados proyectados (Meta 3)
                        </td>
                        <td className="py-3 pr-3 font-semibold text-[#8E1747]">
                          {scenarioCurrent.expectedCasesWon}
                        </td>
                        <td className="py-3 pr-3">{scenarioBase.expectedCasesWon}</td>
                        <td className="py-3 pr-3 text-[#166534]">{scenarioOptimistic.expectedCasesWon}</td>
                        <td className="py-3 text-[#991B1B]">{scenarioPessimistic.expectedCasesWon}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="pt-3 border-t border-[#F0E9DF] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-[#991B1B] mb-1">
                      Cuellos de botella detectados
                    </div>
                    {scenarioCurrent.bottlenecks.length === 0 ? (
                      <p className="text-[#166534]">Sin cuellos críticos bajo los parámetros actuales.</p>
                    ) : (
                      <ul className="list-disc pl-4 space-y-1 text-[#524B50]">
                        {scenarioCurrent.bottlenecks.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-[#1E1B1E] mb-1">
                      Componentes afectados y necesidades adicionales
                    </div>
                    <p className="text-[#524B50] mb-1">
                      Componentes:{' '}
                      <strong>
                        {scenarioCurrent.affectedComponents.length > 0
                          ? scenarioCurrent.affectedComponents.join(', ')
                          : 'Ninguno'}
                      </strong>
                    </p>
                    <p className="text-[#4A153B] font-medium">
                      {scenarioCurrent.additionalNeeds}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
