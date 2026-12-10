import React, { useState } from 'react';
import { Scale, Plus, ArrowRight } from 'lucide-react';
import { useProjectStore } from '../hooks/useProjectStore';
import { pdhApi } from '../services/api';
import { computeOperationalMetrics, formatMxn } from '../utils/calculations';
import { DataStatusLine, GoalProgressBar, KpiCard } from '../components/ui/DataBadge';
import type { LegalStage } from '../types/pdh';

const LEGAL_PIPELINE: Array<{ key: LegalStage; label: string }> = [
  { key: 'identificado', label: 'Identificado' },
  { key: 'documentado', label: 'Documentado' },
  { key: 'presentado', label: 'Presentado' },
  { key: 'en_proceso', label: 'En proceso' },
  { key: 'retiro_producto', label: 'Producto retirado' },
  { key: 'reparacion', label: 'Reparación' },
  { key: 'ganado', label: 'Caso ganado' },
];

export const LegalDefense: React.FC = () => {
  const { dataset, role, applyDataset, notifyError } = useProjectStore();
  const ops = computeOperationalMetrics(dataset);
  const isExposureMode = role === 'Consulta ejecutiva';

  const [title, setTitle] = useState('');
  const [jurisdiction, setJurisdiction] = useState(
    'México (Ley 2022 / INPI / IMPI / INDAUTOR)'
  );
  const [linkedDesignCode, setLinkedDesignCode] = useState(
    dataset.designs[0]?.code || 'BS-IST-2026-001'
  );
  const [linkedAlertId, setLinkedAlertId] = useState(
    dataset.alerts[0]?.id || 'ia-001'
  );
  const [legalCostMxn, setLegalCostMxn] = useState(28000);
  const [communityVetoApproved, setCommunityVetoApproved] = useState(false);

  const projectCases = dataset.legalCases.filter((c) => c.id !== 'leg-ref-2025');
  const identifiedCount = projectCases.length;
  const documentedCount = projectCases.filter((c) =>
    ['documentado', 'presentado', 'en_proceso', 'retiro_producto', 'reparacion', 'ganado'].includes(c.stage)
  ).length;
  const submittedCount = projectCases.filter((c) =>
    ['presentado', 'en_proceso', 'retiro_producto', 'reparacion', 'ganado'].includes(c.stage)
  ).length;
  const inProcessCount = projectCases.filter((c) => c.stage === 'en_proceso').length;

  const casesWithDuration = projectCases.filter((c) => c.resolutionDays !== null);
  const avgResolutionDays =
    casesWithDuration.length > 0
      ? casesWithDuration.reduce((a, b) => a + (b.resolutionDays || 0), 0) /
        casesWithDuration.length
      : null;

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      notifyError('Describe el expediente jurídico.');
      return;
    }
    try {
      const res = await pdhApi.createLegalCase(role, {
        title,
        jurisdiction,
        linkedDesignCode,
        linkedAlertId,
        legalCostMxn,
        communityVetoApproved,
      });
      applyDataset(res.dataset, 'Expediente agregado al pipeline legal.');
      setTitle('');
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al registrar expediente.');
    }
  };

  const handleAdvanceStage = async (caseId: string, currentStage: LegalStage) => {
    const idx = LEGAL_PIPELINE.findIndex((p) => p.key === currentStage);
    if (idx === -1 || idx >= LEGAL_PIPELINE.length - 1) return;
    const nextStage = LEGAL_PIPELINE[idx + 1].key;
    try {
      const res = await pdhApi.updateLegalCase(role, caseId, { stage: nextStage });
      applyDataset(res.dataset, `Expediente avanzado a "${nextStage}".`);
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'No se pudo avanzar el expediente.');
    }
  };

  const handleToggleConsent = async (caseId: string, approved: boolean) => {
    try {
      const res = await pdhApi.updateLegalCase(role, caseId, {
        communityVetoApproved: approved,
      });
      applyDataset(res.dataset, 'Validación comunitaria actualizada.');
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al actualizar consentimiento.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E5DDD2] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#8E1747]">
            Línea operativa 03 · DEFENSA LEGAL — Actuar
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B1E] mt-1">
            Red jurídica en México, EE. UU. y Unión Europea
          </h1>
          <p className="text-xs text-[#524B50] mt-1">
            Retiro, reparación y no repetición con consentimiento de Asamblea.
          </p>
        </div>
        <div className="text-right shrink-0 font-mono">
          <div className="text-3xl font-semibold text-[#4A153B]">
            {ops.legal.wonCases} <span className="text-base text-[#6B6369]">/ 3</span>
          </div>
          <div className="text-xs text-[#6B6369]">Casos ganados meta 2028</div>
        </div>
      </div>

      {/* Progress Bars toward 3 Won Cases */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GoalProgressBar
          label="Meta 2028 · Casos ganados (MX · EE. UU. · UE)"
          current={ops.legal.wonCases}
          target={3}
          unit="casos"
          status={ops.legal.wonCases > 0 ? 'real_verificado' : 'pendiente_captura'}
          note="1 antecedente externo citado (SECULTA–SHEIN 2025)"
        />
        <GoalProgressBar
          label="Expedientes documentados en pipeline"
          current={documentedCount}
          target={3}
          unit="expedientes"
          status={documentedCount > 0 ? 'simulado' : 'pendiente_captura'}
          note="Requiere prueba BORDADO-SAFE + veto aprobado"
        />
      </div>

      {/* 5 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard
          label="Identificados"
          value={String(identifiedCount)}
          status={identifiedCount > 0 ? 'simulado' : 'pendiente_captura'}
          source="Pipeline Defensa Legal"
        />
        <KpiCard
          label="Documentados"
          value={String(documentedCount)}
          status={documentedCount > 0 ? 'simulado' : 'pendiente_captura'}
          source="Con prueba fechada"
        />
        <KpiCard
          label="Presentados / En proceso"
          value={`${submittedCount} / ${inProcessCount}`}
          status={submittedCount > 0 ? 'simulado' : 'pendiente_captura'}
          source="Con veto aprobado"
        />
        <KpiCard
          label="Retiros / Reparaciones"
          value={`${ops.legal.removedProducts} · ${formatMxn(ops.legal.totalReparationsMxn)}`}
          status="pendiente_captura"
          source="Expedientes 2026–2028"
        />
        <KpiCard
          label="Ganados / Tiempo / Costo"
          value={`${ops.legal.wonCases} · ${avgResolutionDays ? `${avgResolutionDays} d` : 'Pend.'} · ${formatMxn(ops.legal.totalLegalCostMxn)}`}
          status={ops.legal.wonCases > 0 ? 'simulado' : 'real_verificado'}
          source="Meta: 3 casos ganados"
        />
      </div>

      {/* Pipeline Board with Progress Bars */}
      <section className="bg-white border border-[#E5DDD2] p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
          Pipeline de seguimiento de casos
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {LEGAL_PIPELINE.map((st) => {
            const count = projectCases.filter((c) => c.stage === st.key).length;
            const pct = Math.min(100, (count / 3) * 100);
            return (
              <div
                key={st.key}
                className="border border-[#E5DDD2] bg-[#FAF7F2] p-3 flex flex-col justify-between gap-2"
              >
                <span className="text-[11px] font-semibold text-[#4A153B]">
                  {st.label}
                </span>
                <span className="font-mono text-2xl font-semibold text-[#1E1B1E]">
                  {count} <span className="text-xs text-[#6B6369]">/ 3</span>
                </span>
                <div className="h-1.5 w-full bg-[#E5DDD2] overflow-hidden">
                  <div
                    className="h-full bg-[#8E1747]"
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Form (Hidden in Consulta ejecutiva) + Case List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {!isExposureMode && (
          <form
            onSubmit={handleCreateCase}
            className="lg:col-span-4 bg-white border border-[#E5DDD2] p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B1E]">
              <Plus className="w-4 h-4 text-[#8E1747]" />
              <span>Abrir expediente en pipeline</span>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Título del expediente
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Reclamo por copia en marketplace UE"
                  className="w-full border border-[#D8CCBC] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Jurisdicción
                </label>
                <select
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  className="w-full border border-[#D8CCBC] px-3 py-2 bg-white"
                >
                  <option>México (Ley 2022 / INPI / IMPI / INDAUTOR)</option>
                  <option>Estados Unidos</option>
                  <option>Unión Europea</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-[#524B50] mb-1">
                    Diseño
                  </label>
                  <input
                    type="text"
                    value={linkedDesignCode}
                    onChange={(e) => setLinkedDesignCode(e.target.value)}
                    className="w-full border border-[#D8CCBC] px-2.5 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#524B50] mb-1">
                    Alerta IA
                  </label>
                  <input
                    type="text"
                    value={linkedAlertId}
                    onChange={(e) => setLinkedAlertId(e.target.value)}
                    className="w-full border border-[#D8CCBC] px-2.5 py-2 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Costo jurídico estimado (MXN)
                </label>
                <input
                  type="number"
                  value={legalCostMxn}
                  onChange={(e) => setLegalCostMxn(Number(e.target.value))}
                  className="w-full border border-[#D8CCBC] px-3 py-2 font-mono"
                />
              </div>
              <label className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  checked={communityVetoApproved}
                  onChange={(e) => setCommunityVetoApproved(e.target.checked)}
                />
                <span>Acta de consentimiento de Asamblea emitida</span>
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747]"
            >
              Registrar expediente
            </button>
          </form>
        )}

        <div className={`${isExposureMode ? 'lg:col-span-12' : 'lg:col-span-8'} bg-white border border-[#E5DDD2] p-6 space-y-4`}>
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#8E1747]" />
            <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
              Expedientes y referente histórico
            </h2>
          </div>

          <div className="space-y-3">
            {dataset.legalCases.map((item) => (
              <div
                key={item.id}
                className="border border-[#E5DDD2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-xs">
                  <div className="font-semibold text-sm text-[#1E1B1E]">
                    {item.title}
                  </div>
                  <div className="text-[#524B50]">
                    {item.jurisdiction} · Etapa:{' '}
                    <strong className="text-[#4A153B]">{item.stage}</strong> ·{' '}
                    <span className="font-mono">{item.linkedDesignCode}</span>
                  </div>
                  <div className="text-[#6B6369]">{item.statusNote}</div>
                  <DataStatusLine
                    status={item.isSimulated ? 'simulado' : 'real_verificado'}
                    source={
                      item.communityVetoApproved
                        ? 'Consentimiento comunitario verificado'
                        : 'Requiere consentimiento de Asamblea'
                    }
                  />
                </div>

                {!isExposureMode && item.id !== 'leg-ref-2025' && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleConsent(item.id, !item.communityVetoApproved)
                      }
                      className={`px-2.5 py-1.5 text-xs border ${
                        item.communityVetoApproved
                          ? 'border-[#15803D] text-[#166534] bg-[#F0FDF4]'
                          : 'border-[#D97706] text-[#92400E] bg-[#FFFBEB]'
                      }`}
                    >
                      {item.communityVetoApproved
                        ? 'Asamblea aprobó'
                        : 'Aprobar Asamblea'}
                    </button>
                    {item.stage !== 'ganado' && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStage(item.id, item.stage)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747]"
                      >
                        <span>Avanzar etapa</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
