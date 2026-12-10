import React, { useState } from 'react';
import { Eye, CheckCircle2, XCircle, AlertTriangle, Plus } from 'lucide-react';
import { useProjectStore } from '../hooks/useProjectStore';
import { pdhApi } from '../services/api';
import { computeOperationalMetrics, formatMxn } from '../utils/calculations';
import { DataStatusLine, KpiCard } from '../components/ui/DataBadge';
import type { IaWatchWorkflowStage } from '../types/pdh';

const WORKFLOW_STEPS: Array<{ key: IaWatchWorkflowStage; label: string }> = [
  { key: 'diseno_registrado', label: '1. Diseño registrado' },
  { key: 'monitoreo', label: '2. Monitoreo IA' },
  { key: 'coincidencia', label: '3. Coincidencia' },
  { key: 'verificacion_humana', label: '4. Verificación humana' },
  { key: 'evidencia', label: '5. Evidencia fechada' },
  { key: 'reporte', label: '6. Reporte a Defensa' },
];

export const IaWatch: React.FC = () => {
  const { dataset, role, applyDataset, notifyError } = useProjectStore();
  const ops = computeOperationalMetrics(dataset);
  const isExposureMode = role === 'Consulta ejecutiva';

  const [designCode, setDesignCode] = useState(
    dataset.designs[0]?.code || 'BS-IST-2026-001'
  );
  const [platform, setPlatform] = useState('SHEIN');
  const [similarityScore, setSimilarityScore] = useState(88);
  const [listedPriceMxn, setListedPriceMxn] = useState(342);
  const [submitting, setSubmitting] = useState(false);

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await pdhApi.createAlert(role, {
        designCode,
        platform,
        similarityScore,
        listedPriceMxn,
        isSimulated: true,
      });
      applyDataset(
        res.dataset,
        'Coincidencia simulada enviada obligatoriamente a Verificación Humana.'
      );
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al generar alerta.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (
    alertId: string,
    decision: 'plagio_confirmado' | 'falso_positivo'
  ) => {
    try {
      const res = await pdhApi.verifyAlert(role, alertId, decision, true);
      applyDataset(
        res.dataset,
        decision === 'plagio_confirmado'
          ? 'Verificación humana completada: evidencia lista para reporte.'
          : 'Alerta marcada como falso positivo por revisor humano.'
      );
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al verificar alerta.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E5DDD2] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#8E1747]">
            Línea operativa 02 · IA-WATCH — Detectar
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B1E] mt-1">
            Monitoreo con inteligencia artificial y verificación humana obligatoria
          </h1>
          <p className="text-sm text-[#524B50] mt-1">
            Meta 2028: reducir el plagio digital en 30%. Regla operativa estricta: ninguna coincidencia de IA se clasifica como plagio confirmado sin revisión humana previa.
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="font-mono text-2xl font-semibold text-[#4A153B]">−30%</div>
          <div className="text-xs text-[#6B6369]">Línea base por levantar (Año 1)</div>
        </div>
      </div>

      {/* 8 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Plataformas monitoreadas"
          value={String(ops.iaWatch.platformsMonitored)}
          status="simulado"
          source="SHEIN, Temu, Amazon, AliExpress, ML, Etsy"
          unit="Marketplaces"
        />
        <KpiCard
          label="Diseños analizados"
          value={String(ops.iaWatch.designsAnalyzed)}
          status="simulado"
          source="Cola vinculada a BORDADO-SAFE"
          unit="Diseños"
        />
        <KpiCard
          label="Coincidencias detectadas"
          value={String(ops.iaWatch.totalMatches)}
          status="simulado"
          source="Motor de similitud visual"
          unit="Coincidencias"
        />
        <KpiCard
          label="Alertas confirmadas (tras revisión)"
          value={String(ops.iaWatch.confirmedPlagiarism)}
          status={ops.iaWatch.confirmedPlagiarism > 0 ? 'simulado' : 'pendiente_captura'}
          source="Verificación humana"
          unit="Confirmadas"
        />
        <KpiCard
          label="Falsos positivos descartados"
          value={String(ops.iaWatch.falsePositives)}
          status="simulado"
          source="Triaje humano"
          unit="Descartadas"
        />
        <KpiCard
          label="Casos pendientes de revisión humana"
          value={String(ops.iaWatch.pendingReview)}
          status="pendiente_captura"
          source="Cola de analistas"
          unit="Pendientes"
        />
        <KpiCard
          label="Tiempo promedio de detección"
          value={
            ops.iaWatch.avgDetectionHours !== null
              ? `${ops.iaWatch.avgDetectionHours.toFixed(1)} h`
              : 'Pendiente'
          }
          status="simulado"
          source="Muestra de rastreo"
          unit="Horas"
        />
        <KpiCard
          label="Porcentaje de alertas verificadas"
          value={`${ops.iaWatch.verifiedPct.toFixed(1)}%`}
          status="simulado"
          source="Revisión humana completada"
          unit="% verificadas"
        />
      </div>

      {/* Mandatory Workflow Diagram */}
      <section className="bg-white border border-[#E5DDD2] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
            Flujo de trabajo obligatorio (Human-in-the-Loop)
          </h2>
          <span className="text-xs font-medium text-[#92400E]">
            Prohibido etiquetar plagio automático sin revisión humana
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {WORKFLOW_STEPS.map((st) => {
            const count = dataset.alerts.filter((a) => a.stage === st.key).length;
            return (
              <div
                key={st.key}
                className="border border-[#E5DDD2] bg-[#FAF7F2] p-3 flex flex-col justify-between"
              >
                <div className="text-xs font-semibold text-[#4A153B]">{st.label}</div>
                <div className="font-mono tabular-nums text-lg font-semibold text-[#1E1B1E] mt-2">
                  {st.key === 'diseno_registrado'
                    ? dataset.designs.length
                    : count}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Create Simulated Match + Verification Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {!isExposureMode && (
          <form
            onSubmit={handleCreateAlert}
            className="lg:col-span-4 bg-white border border-[#E5DDD2] p-6 space-y-4"
          >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B1E]">
            <Plus className="w-4 h-4 text-[#8E1747]" />
            <span>Simular coincidencia de IA</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-[#524B50] mb-1">
                Diseño registrado de referencia
              </label>
              <select
                value={designCode}
                onChange={(e) => setDesignCode(e.target.value)}
                className="w-full border border-[#D8CCBC] px-3 py-2 bg-white"
              >
                {dataset.designs.map((d) => (
                  <option key={d.id} value={d.code}>
                    {d.code} — {d.community}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#524B50] mb-1">
                Marketplace detectado
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full border border-[#D8CCBC] px-3 py-2 bg-white"
              >
                <option>SHEIN</option>
                <option>Temu</option>
                <option>Amazon</option>
                <option>AliExpress</option>
                <option>Mercado Libre</option>
                <option>Etsy</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#524B50] mb-1">
                Similitud visual estimada (%)
              </label>
              <input
                type="number"
                min={45}
                max={99}
                value={similarityScore}
                onChange={(e) => setSimilarityScore(Number(e.target.value))}
                className="w-full border border-[#D8CCBC] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-[#524B50] mb-1">
                Precio de la copia publicada (MXN)
              </label>
              <input
                type="number"
                min={80}
                max={5000}
                value={listedPriceMxn}
                onChange={(e) => setListedPriceMxn(Number(e.target.value))}
                className="w-full border border-[#D8CCBC] px-3 py-2 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747] disabled:opacity-50"
          >
            Enviar coincidencia a revisión humana
          </button>
        </form>
        )}

        <div className={`${isExposureMode ? 'lg:col-span-12' : 'lg:col-span-8'} bg-white border border-[#E5DDD2] p-6 space-y-4`}>
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#8E1747]" />
            <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
              Cola de verificación humana y evidencia
            </h2>
          </div>

          <div className="space-y-3">
            {dataset.alerts.map((alert) => (
              <div
                key={alert.id}
                className="border border-[#E5DDD2] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-[#4A153B]">
                      {alert.designCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#1E1B1E]">{alert.platform}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">
                      Similitud {alert.similarityScore.toFixed(1)}%
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#991B1B]">
                      Copia {formatMxn(alert.listedPriceMxn)}
                    </span>
                  </div>
                  <div className="text-[#524B50]">
                    Estado de revisión:{' '}
                    <strong className="text-[#1E1B1E]">
                      {alert.humanVerification === 'pendiente'
                        ? 'Pendiente de verificación humana (No confirmado como plagio)'
                        : alert.humanVerification === 'plagio_confirmado'
                          ? 'Verificado por analista: Plagio confirmado · Evidencia lista'
                          : 'Descartado por analista: Falso positivo'}
                    </strong>
                  </div>
                  <DataStatusLine
                    status={alert.isSimulated ? 'simulado' : 'real_verificado'}
                    source={`Detección en ${alert.detectionHours} h`}
                  />
                </div>

                {!isExposureMode && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleVerify(alert.id, 'plagio_confirmado')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Confirmar plagio</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVerify(alert.id, 'falso_positivo')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D8CCBC] text-[#524B50] hover:bg-[#FAF7F2]"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Falso positivo</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-[#FAF7F2] border border-[#E5DDD2] p-3 text-xs text-[#524B50] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
            <span>
              Principio de control de calidad: una coincidencia algorítmica alta nunca constituye prueba jurídica por sí sola hasta completar revisión humana y validación de autoría.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
