import React, { useState } from 'react';
import { AlertCircle, DollarSign } from 'lucide-react';
import { useProjectStore } from '../hooks/useProjectStore';
import { pdhApi } from '../services/api';
import { computeFinancialSummary, formatMxn, formatPct } from '../utils/calculations';
import { KpiCard } from '../components/ui/DataBadge';
import {
  InteractiveBarChart,
  InteractiveDonutChart,
} from '../components/ui/InteractiveCharts';

export const FinancialIntelligence: React.FC = () => {
  const { dataset, role, applyDataset, notifyError } = useProjectStore();
  const fin = computeFinancialSummary(dataset);
  const isExposureMode = role === 'Consulta ejecutiva';

  const [confirmedInput, setConfirmedInput] = useState(
    dataset.finance.confirmedFundingMxn
  );
  const [receivedInput, setReceivedInput] = useState(
    dataset.finance.currentActuals.receivedMxn
  );
  const [exercisedInput, setExercisedInput] = useState(
    dataset.finance.currentActuals.exercisedMxn
  );
  const [committedInput, setCommittedInput] = useState(
    dataset.finance.currentActuals.committedMxn
  );
  const [saving, setSaving] = useState(false);

  const handleSaveFinance = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await pdhApi.updateFinance(role, {
        confirmedFundingMxn: confirmedInput,
        receivedMxn: receivedInput,
        exercisedMxn: exercisedInput,
        committedMxn: committedInput,
      });
      applyDataset(res.dataset, 'Datos financieros actuales actualizados.');
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al actualizar finanzas.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E5DDD2] p-6">
        <div className="text-xs font-medium text-[#8E1747]">
          09 · Financial Intelligence (Libro 2026–2028)
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B1E] mt-1">
          Presupuesto, procuración de fondos y flujo de caja real
        </h1>
        <p className="text-sm text-[#524B50] mt-1">
          Separación estricta entre presupuesto aprobado, financiamiento confirmado, dinero realmente recibido, ejercido y comprometido.
        </p>
      </div>

      {/* Historical Snapshot Callout */}
      <div className="bg-[#2C0922] text-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#E85D3F] shrink-0 mt-0.5" />
          <div>
            <div className="text-xs uppercase tracking-widest text-[#E85D3F] font-semibold">
              Fotografía histórica del documento · {dataset.finance.historicalSnapshotNov2026.dateLabel}
            </div>
            <p className="text-sm mt-1 text-white/95">
              {dataset.finance.historicalSnapshotNov2026.note}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6 font-mono tabular-nums shrink-0 text-xs">
          <div>
            <div className="text-white/60">Recibido nov-2026</div>
            <div className="text-lg font-semibold">
              {formatMxn(dataset.finance.historicalSnapshotNov2026.receivedMxn)}
            </div>
          </div>
          <div>
            <div className="text-white/60">Ejercido nov-2026</div>
            <div className="text-lg font-semibold">
              {formatMxn(dataset.finance.historicalSnapshotNov2026.exercisedMxn)}
            </div>
          </div>
        </div>
      </div>

      {/* Primary Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Presupuesto aprobado (2026–2028)"
          value={formatMxn(fin.total)}
          status="meta"
          source="Anexo 7 · Presupuesto organizacional"
        />
        <KpiCard
          label="Financiamiento confirmado"
          value={formatMxn(fin.confirmed)}
          status="real_verificado"
          unit={formatPct(fin.confirmedPct)}
          source={dataset.finance.confirmedFunder}
        />
        <KpiCard
          label="Financiamiento por procurar"
          value={formatMxn(fin.pending)}
          status="pendiente_captura"
          unit={formatPct(fin.pendingPct)}
          source="Brecha años 1–3"
        />
        <KpiCard
          label="Dinero recibido / ejercido actual"
          value={`${formatMxn(fin.received)} / ${formatMxn(fin.exercised)}`}
          status={dataset.finance.currentActuals.status}
          source={`Actualizado: ${dataset.finance.currentActuals.updatedBy}`}
          detail={`Comprometido: ${formatMxn(fin.committed)} · Ejecución vs aprobado: ${formatPct(fin.executionVsApprovedPct)}`}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-[#E5DDD2] p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1E1B1E] mb-4">
            Distribución presupuestaria (53% / 47%)
          </h2>
          <InteractiveDonutChart
            centerValue={formatMxn(fin.total)}
            centerLabel="Libro 2026–2028"
            formatValue={(v) => formatMxn(v)}
            segments={[
              {
                label: 'Equipo y operación (53%)',
                value: fin.teamOpsMxn,
                color: '#4A153B',
                sublabel: 'Coordinación, logística comunitaria y red legal',
              },
              {
                label: 'Programas (47%)',
                value: fin.programsMxn,
                color: '#E85D3F',
                sublabel: 'BORDADO-SAFE, IA-WATCH, talleres y Escuela de Gobernanza',
              },
            ]}
          />
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E5DDD2] p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1E1B1E] mb-4">
            Flujo de financiamiento: Aprobado vs Recibido vs Ejercido
          </h2>
          <InteractiveBarChart
            unit="MXN"
            formatValue={(v) => formatMxn(v)}
            data={[
              {
                label: 'Aprobado total',
                value: fin.total,
                color: '#4A153B',
              },
              {
                label: 'Confirmado',
                value: fin.confirmed,
                color: '#8E1747',
              },
              {
                label: 'Recibido actual',
                value: fin.received,
                color: '#15803D',
              },
              {
                label: 'Comprometido',
                value: fin.committed,
                color: '#D97706',
              },
              {
                label: 'Ejercido actual',
                value: fin.exercised,
                color: '#E85D3F',
              },
              {
                label: 'Por procurar',
                value: fin.pending,
                color: '#6B6369',
              },
            ]}
          />
        </div>
      </div>

      {/* Edit Current Actuals (Hidden in Consulta ejecutiva) + Sustainability Projection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {!isExposureMode && (
          <form
            onSubmit={handleSaveFinance}
            className="lg:col-span-5 bg-white border border-[#E5DDD2] p-6 space-y-4"
          >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B1E]">
            <DollarSign className="w-4 h-4 text-[#8E1747]" />
            <span>Actualizar datos financieros actuales</span>
          </div>
          <p className="text-xs text-[#6B6369]">
            La fotografía histórica de noviembre 2026 ($0 recibido / $0 ejercido) permanece intacta como línea de referencia del informe.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium text-[#524B50] mb-1">
                Confirmado acumulado (MXN)
              </label>
              <input
                type="number"
                min={0}
                value={confirmedInput}
                onChange={(e) => setConfirmedInput(Number(e.target.value))}
                className="w-full border border-[#D8CCBC] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-[#524B50] mb-1">
                Recibido en cuenta (MXN)
              </label>
              <input
                type="number"
                min={0}
                value={receivedInput}
                onChange={(e) => setReceivedInput(Number(e.target.value))}
                className="w-full border border-[#D8CCBC] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-[#524B50] mb-1">
                Ejercido comprobado (MXN)
              </label>
              <input
                type="number"
                min={0}
                value={exercisedInput}
                onChange={(e) => setExercisedInput(Number(e.target.value))}
                className="w-full border border-[#D8CCBC] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-[#524B50] mb-1">
                Comprometido (MXN)
              </label>
              <input
                type="number"
                min={0}
                value={committedInput}
                onChange={(e) => setCommittedInput(Number(e.target.value))}
                className="w-full border border-[#D8CCBC] px-3 py-2 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747] disabled:opacity-50"
          >
            {saving ? 'Guardando...' : 'Guardar actualización financiera'}
          </button>
        </form>
        )}

        <div className={`${isExposureMode ? 'lg:col-span-12' : 'lg:col-span-7'} bg-white border border-[#E5DDD2] p-6 space-y-4`}>
          <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
            Proyección de sostenibilidad 2026–2028
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5DDD2] text-[#6B6369]">
                  <th className="py-2 pr-3 font-semibold">Año</th>
                  <th className="py-2 pr-3 font-semibold">Presupuesto planeado</th>
                  <th className="py-2 pr-3 font-semibold">Confirmado</th>
                  <th className="py-2 pr-3 font-semibold">Por procurar</th>
                  <th className="py-2 font-semibold">Talleres meta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E9DF] font-mono tabular-nums">
                {dataset.finance.yearlyPlan.map((y) => (
                  <tr key={y.year}>
                    <td className="py-3 pr-3 font-sans font-semibold text-[#1E1B1E]">
                      {y.year}
                    </td>
                    <td className="py-3 pr-3">{formatMxn(y.plannedBudgetMxn)}</td>
                    <td className="py-3 pr-3 text-[#166534]">
                      {formatMxn(y.confirmedMxn)}
                    </td>
                    <td className="py-3 pr-3 text-[#991B1B]">
                      {formatMxn(y.pendingMxn)}
                    </td>
                    <td className="py-3">{y.workshopsTarget}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[#524B50] leading-relaxed">
            La sostenibilidad post-2028 depende de consolidar comercio justo trazable y esquemas de licenciamiento aprobados por Asamblea Comunitaria para reducir la dependencia de donantes externos.
      {/* Presupuesto por año — POA 1, POA 2 y POA 3 */}
          </p>
      <div className="mt-6 border-t border-[#E5DCCB] pt-5">
        <h3 className="text-base font-bold text-[#1E1B16]">Presupuesto por año — POA 1, POA 2 y POA 3</h3>
        <p className="mt-1 text-xs text-[#524B50] leading-relaxed">Desglose por actividad, en pesos mexicanos (MXN).</p>
        <h4 className="mt-5 text-sm font-bold text-[#1E1B16]">AÑO 1 — 2026 — Total $347,009</h4>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="pb-2 pr-3 text-xs uppercase tracking-wide text-[#524B50]">Actividad</th>
                <th className="pb-2 text-xs uppercase tracking-wide text-[#524B50]">Monto (MXN)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DF] font-mono tabular-nums">
              <tr><td className="py-2 pr-3 font-sans">ACT-01 Constitución de la ONG</td><td className="py-2">$9,718</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT-02 BORDADO-SAFE, plataforma de registro y trazabilidad</td><td className="py-2">$83,789</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT-03 Piloto IA-WATCH de monitoreo de plagio</td><td className="py-2">$37,576</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT-04 Convenio y red de defensa legal</td><td className="py-2">$25,267</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT-05 Asamblea comunitaria y Escuela de Gobernanza</td><td className="py-2">$45,350</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT-06 Línea base y sistema MEAL</td><td className="py-2">$11,877</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT-07 Comercialización justa y catálogo de venta (piloto)</td><td className="py-2">$5,939</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT-08 Comunicación y posicionamiento antiplagio</td><td className="py-2">$7,558</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT-09 Administración, finanzas y procuración de fondos</td><td className="py-2">$119,935</td></tr>
              <tr><td className="py-2 pr-3 font-sans font-semibold">Total Año 1 — 2026</td><td className="py-2 font-semibold">$347,009</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-[#524B50] leading-relaxed">Financiamiento Año 1: confirmado FHI 360 $46,268 (13%) · proyectado Anexo 7 $208,205 (60%) · sin fuente $92,536 (27%).</p>
        <h4 className="mt-5 text-sm font-bold text-[#1E1B16]">AÑO 2 — 2027 — Total $335,555</h4>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="pb-2 pr-3 text-xs uppercase tracking-wide text-[#524B50]">Actividad</th>
                <th className="pb-2 text-xs uppercase tracking-wide text-[#524B50]">Monto (MXN)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DF] font-mono tabular-nums">
              <tr><td className="py-2 pr-3 font-sans">ACT2-01 Consolidación institucional y cumplimiento (la constitución fue gasto único del Año 1)</td><td className="py-2">$0</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT2-02 BORDADO-SAFE, escalamiento del registro</td><td className="py-2">$33,419</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT2-03 IA-WATCH, operación continua de monitoreo</td><td className="py-2">$14,253</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT2-04 Defensa legal, casos estratégicos</td><td className="py-2">$30,235</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT2-05 Escuela de Gobernanza, consolidación de guardianas</td><td className="py-2">$17,816</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT2-06 MEAL, medición anual comparativa</td><td className="py-2">$8,099</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT2-07 Comercialización justa, escalamiento a 20 talleres</td><td className="py-2">$12,958</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT2-08 Comunicación y posicionamiento antiplagio (Año 2)</td><td className="py-2">$9,178</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT2-09 Administración, finanzas y procuración de fondos (62% del Año 2)</td><td className="py-2">$209,596</td></tr>
              <tr><td className="py-2 pr-3 font-sans font-semibold">Total Año 2 — 2027</td><td className="py-2 font-semibold">$335,555</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-[#524B50] leading-relaxed">Financiamiento Año 2: confirmado FHI 360 $69,402 (21%) · sin ninguna fuente $266,152 (79%).</p>
        <h4 className="mt-5 text-sm font-bold text-[#1E1B16]">AÑO 3 — 2028 — Total $359,978</h4>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="pb-2 pr-3 text-xs uppercase tracking-wide text-[#524B50]">Actividad</th>
                <th className="pb-2 text-xs uppercase tracking-wide text-[#524B50]">Monto (MXN)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DF] font-mono tabular-nums">
              <tr><td className="py-2 pr-3 font-sans">ACT3-01 Sostenibilidad institucional y renovación de gobierno (la constitución fue gasto único del Año 1)</td><td className="py-2">$0</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT3-02 BORDADO-SAFE, meta de 500 diseños registrados</td><td className="py-2">$32,663</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT3-03 IA-WATCH, operación y transferencia tecnológica</td><td className="py-2">$15,117</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT3-04 Defensa legal, cierre de casos y precedentes</td><td className="py-2">$34,554</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT3-05 Escuela de Gobernanza, guardianas consolidadas</td><td className="py-2">$17,816</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT3-06 MEAL, evaluación final del periodo 2026–2028</td><td className="py-2">$14,037</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT3-07 Comercialización justa, consolidación a 30 talleres</td><td className="py-2">$15,117</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT3-08 Comunicación y posicionamiento antiplagio (Año 3)</td><td className="py-2">$10,258</td></tr>
              <tr><td className="py-2 pr-3 font-sans">ACT3-09 Administración, finanzas y procuración de fondos (61% del Año 3)</td><td className="py-2">$220,414</td></tr>
              <tr><td className="py-2 pr-3 font-sans font-semibold">Total Año 3 — 2028</td><td className="py-2 font-semibold">$359,978</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-[#524B50] leading-relaxed">Financiamiento Año 3: confirmado FHI 360 $23,134 (6%) · sin ninguna fuente $336,842 (94%).</p>
        <p className="mt-3 text-xs text-[#524B50] leading-relaxed">Aprobado no es recibido: $0 recibido, $0 ejercido.</p>
        <p className="mt-2 text-xs text-[#524B50] leading-relaxed">El Año 2 se obtiene aplicando al estimado del Año 2 el mismo factor del Año 1 (10.8% = $347,009 entre $3,213,630, para concordar con el Anexo 7).</p>
        <p className="mt-2 text-xs text-[#524B50] leading-relaxed">Total del periodo 2026–2028: $1,042,542. Confirmado total: $138,804 (13.3%), solo FHI 360. Brecha total: $903,738.</p>
        <p className="mt-2 text-xs text-[#524B50] leading-relaxed">Escalamiento 2026–2028: diseños 150 → 325 → 500 acumulados · talleres 10 → 20 → 30 · casos legales 0 → 1 → 3 acumulados · 20 guardianas activas sostenidas.</p>
      </div>
        </div>
      </div>
    </div>
  );
};
