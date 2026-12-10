import React, { useState } from 'react';
import { Activity, Plus } from 'lucide-react';
import { useProjectStore } from '../hooks/useProjectStore';
import { pdhApi } from '../services/api';
import { DataStatusLine, GoalProgressBar } from '../components/ui/DataBadge';
import type { DataStatus, MeIndicator } from '../types/pdh';

export const MonitoringEvaluation: React.FC = () => {
  const { dataset, role, applyDataset, notifyError } = useProjectStore();
  const isExposureMode = role === 'Consulta ejecutiva';

  const [selectedInd, setSelectedInd] = useState<MeIndicator>(
    dataset.indicators[0]
  );
  const [periodType, setPeriodType] = useState<'Mensual' | 'Trimestral' | 'Anual'>('Trimestral');
  const [periodLabel, setPeriodLabel] = useState('Q1 2027');
  const [valueInput, setValueInput] = useState('');
  const [captureStatus, setCaptureStatus] = useState<DataStatus>('real_verificado');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const activeIndicator =
    dataset.indicators.find((i) => i.id === selectedInd.id) || dataset.indicators[0];

  const handleCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const val = valueInput.trim() === '' ? null : Number(valueInput);
      const res = await pdhApi.captureIndicator(role, activeIndicator.id, {
        periodType,
        periodLabel,
        value: val,
        status: captureStatus,
        notes,
      });
      applyDataset(res.dataset, `Medición registrada para ${activeIndicator.name}.`);
      setValueInput('');
      setNotes('');
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al capturar medición.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E5DDD2] p-6">
        <div className="text-xs font-medium text-[#8E1747]">
          10 · Monitoring & Evaluation Engine (Metas 2026–2028)
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B1E] mt-1">
          Progreso hacia metas e indicadores M&E
        </h1>
        <p className="text-xs text-[#524B50] mt-1">
          Líneas base de ingreso y plagio marcadas como pendientes hasta medición en Año 1.
        </p>
      </div>

      {/* Visual Goal Progress Bars for All 6 Indicators */}
      <section aria-label="Barras de progreso hacia metas 2028">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dataset.indicators.map((ind) => (
            <GoalProgressBar
              key={ind.id}
              label={ind.name}
              current={ind.currentValue}
              target={ind.target2028}
              unit={ind.unit}
              status={ind.currentStatus}
              note={ind.baseline}
            />
          ))}
        </div>
      </section>

      {/* Master Indicators Table */}
      <section className="bg-white border border-[#E5DDD2] p-6">
        <h2 className="font-serif text-xl font-semibold text-[#1E1B1E] mb-4">
          Tablero maestro de indicadores 2028
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5DDD2] text-[#6B6369]">
                <th className="py-2.5 pr-4 font-semibold">Indicador</th>
                <th className="py-2.5 pr-4 font-semibold">Línea base</th>
                <th className="py-2.5 pr-4 font-semibold">Meta 2028</th>
                <th className="py-2.5 pr-4 font-semibold">Avance vs Meta</th>
                <th className="py-2.5 pr-4 font-semibold">Periodicidad</th>
                <th className="py-2.5 font-semibold">Semáforo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DF]">
              {dataset.indicators.map((ind) => {
                const currentNum = ind.currentValue ?? 0;
                const pct =
                  ind.target2028 > 0
                    ? Math.min(100, (currentNum / ind.target2028) * 100)
                    : 0;
                return (
                  <tr
                    key={ind.id}
                    onClick={() => setSelectedInd(ind)}
                    className={`cursor-pointer hover:bg-[#FAF7F2] ${
                      activeIndicator.id === ind.id ? 'bg-[#FAF7F2]' : ''
                    }`}
                  >
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#1E1B1E]">{ind.name}</div>
                      <div className="text-[11px] text-[#6B6369]">{ind.responsible}</div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="text-[#524B50]">{ind.baseline}</div>
                      <DataStatusLine status={ind.baselineStatus} />
                    </td>
                    <td className="py-3 pr-4 font-mono font-semibold text-[#4A153B] whitespace-nowrap">
                      {ind.targetLabel}
                    </td>
                    <td className="py-3 pr-4 min-w-[160px]">
                      <div className="font-mono text-xs text-[#1E1B1E] mb-1">
                        {ind.currentValue !== null
                          ? `${ind.currentValue} de ${ind.target2028} ${ind.unit}`
                          : `0 de ${ind.target2028} (Pendiente)`}
                      </div>
                      <div className="h-2 w-full bg-[#F3EDE3] border border-[#E5DDD2] overflow-hidden">
                        <div
                          className="h-full bg-[#8E1747]"
                          style={{ width: `${Math.max(2, pct)}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3 pr-4">{ind.periodicity}</td>
                    <td className="py-3 font-medium">
                      {ind.trafficLight === 'verde'
                        ? 'En meta'
                        : ind.trafficLight === 'amarillo'
                          ? 'Seguimiento'
                          : ind.trafficLight === 'rojo'
                            ? 'Alerta'
                            : 'Pendiente'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Technical Sheet + Capture Form (Hidden in Consulta ejecutiva) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`${isExposureMode ? 'lg:col-span-12' : 'lg:col-span-7'} bg-white border border-[#E5DDD2] p-6 space-y-4`}>
          <div className="flex items-center gap-2 text-xs font-medium text-[#8E1747]">
            <Activity className="w-4 h-4" />
            <span>Ficha técnica del indicador</span>
          </div>
          <h3 className="font-serif text-xl font-semibold text-[#1E1B1E]">
            {activeIndicator.name}
          </h3>
          <dl className="divide-y divide-[#F0E9DF] text-xs">
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Definición</dt>
              <dd className="text-[#524B50] mt-1">{activeIndicator.definition}</dd>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Fórmula de cálculo</dt>
              <dd className="font-mono text-[11px] bg-[#FAF7F2] border border-[#E5DDD2] p-2 mt-1 text-[#4A153B]">
                {activeIndicator.formula}
              </dd>
            </div>
            <div className="py-2.5 grid grid-cols-2 gap-4">
              <div>
                <dt className="font-semibold text-[#1E1B1E]">Unidad de medida</dt>
                <dd className="text-[#524B50] mt-0.5">{activeIndicator.unit}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#1E1B1E]">Responsable</dt>
                <dd className="text-[#524B50] mt-0.5">{activeIndicator.responsible}</dd>
              </div>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Fuente de verificación</dt>
              <dd className="text-[#524B50] mt-0.5">
                {activeIndicator.verificationSource}
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Evidencia documental</dt>
              <dd className="text-[#524B50] mt-0.5">
                {activeIndicator.documentaryEvidence}
              </dd>
            </div>
          </dl>

          <div className="pt-2">
            <div className="text-xs font-semibold text-[#1E1B1E] mb-2">
              Historial de capturas ({activeIndicator.captures.length})
            </div>
            {activeIndicator.captures.length === 0 ? (
              <GoalProgressBar
                label="Capturas registradas"
                current={0}
                target={1}
                unit="medición inicial"
                status="pendiente_captura"
                note="En espera de levantamiento de Año 1"
              />
            ) : (
              <div className="space-y-2">
                {activeIndicator.captures.map((cap) => (
                  <div
                    key={cap.id}
                    className="border border-[#E5DDD2] px-3 py-2 text-xs flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-semibold">{cap.periodLabel}</span>{' '}
                      <span className="text-[#6B6369]">({cap.periodType})</span>
                      {cap.notes && (
                        <div className="text-[11px] text-[#524B50]">{cap.notes}</div>
                      )}
                    </div>
                    <div className="font-mono font-semibold text-[#4A153B]">
                      {cap.value !== null ? `${cap.value} ${activeIndicator.unit}` : 'Pendiente'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {!isExposureMode && (
          <form
            onSubmit={handleCapture}
            className="lg:col-span-5 bg-white border border-[#E5DDD2] p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B1E]">
              <Plus className="w-4 h-4 text-[#8E1747]" />
              <span>Capturar medición periódica</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Periodicidad
                </label>
                <div className="grid grid-cols-3 gap-1 bg-[#FAF7F2] border border-[#E5DDD2] p-0.5">
                  {(['Mensual', 'Trimestral', 'Anual'] as const).map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setPeriodType(pt)}
                      className={`py-1.5 font-medium ${
                        periodType === pt
                          ? 'bg-[#4A153B] text-white'
                          : 'text-[#524B50]'
                      }`}
                    >
                      {pt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Etiqueta de periodo
                </label>
                <input
                  type="text"
                  value={periodLabel}
                  onChange={(e) => setPeriodLabel(e.target.value)}
                  placeholder="Ej. Ene 2027 / Q1 2027"
                  className="w-full border border-[#D8CCBC] px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Valor medido ({activeIndicator.unit})
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={valueInput}
                  onChange={(e) => setValueInput(e.target.value)}
                  placeholder="Dejar vacío si pendiente"
                  className="w-full border border-[#D8CCBC] px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Estatus del dato
                </label>
                <select
                  value={captureStatus}
                  onChange={(e) => setCaptureStatus(e.target.value as DataStatus)}
                  className="w-full border border-[#D8CCBC] px-3 py-2 bg-white"
                >
                  <option value="real_verificado">Dato real verificado</option>
                  <option value="simulado">Dato simulado</option>
                  <option value="pendiente_captura">Pendiente de captura</option>
                  <option value="linea_base_pendiente">Línea base por levantar</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Nota o evidencia documental
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Acta, folio o referencia..."
                  className="w-full border border-[#D8CCBC] px-3 py-2"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747] disabled:opacity-50"
            >
              {saving ? 'Registrando...' : 'Guardar medición en M&E'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
