import React from 'react';
import { ArrowRight, AlertCircle, ShieldAlert } from 'lucide-react';
import { BENEFICIARIES_DATA, PROJECT_META } from '../data/pdfTruth';
import { useProjectStore } from '../hooks/useProjectStore';
import {
  computeFinancialSummary,
  computeOperationalMetrics,
  formatMxn,
  formatPct,
} from '../utils/calculations';
import { DataStatusLine, KpiCard } from '../components/ui/DataBadge';
import { EditorialImage } from '../components/ui/EditorialImage';
import {
  InteractiveBarChart,
  InteractiveDonutChart,
  TrajectoryComparisonChart,
} from '../components/ui/InteractiveCharts';

export const ExecutiveOverview: React.FC = () => {
  const { dataset, period, setActiveModule } = useProjectStore();
  const fin = computeFinancialSummary(dataset);
  const ops = computeOperationalMetrics(dataset);

  const selectedYearPlan =
    period === 'acumulado'
      ? null
      : dataset.finance.yearlyPlan.find((y) => y.year === period) || null;

  const periodBudgetMxn = selectedYearPlan
    ? selectedYearPlan.plannedBudgetMxn
    : fin.total;
  const periodConfirmedMxn = selectedYearPlan
    ? selectedYearPlan.confirmedMxn
    : fin.confirmed;
  const periodPendingMxn = selectedYearPlan
    ? selectedYearPlan.pendingMxn
    : fin.pending;
  const periodConfirmedPct =
    periodBudgetMxn > 0 ? (periodConfirmedMxn / periodBudgetMxn) * 100 : 0;
  const periodPendingPct =
    periodBudgetMxn > 0 ? (periodPendingMxn / periodBudgetMxn) * 100 : 0;

  const criticalRisks = dataset.risks.filter(
    (r) => r.probability * r.impact >= 16
  ).length;
  const mediumRisks = dataset.risks.filter((r) => {
    const score = r.probability * r.impact;
    return score >= 9 && score < 16;
  }).length;
  const lowRisks = dataset.risks.length - criticalRisks - mediumRisks;

  return (
    <div className="space-y-8">
      {/* Editorial Hero Split */}
      <section className="bg-white border border-[#E5DDD2] grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#8E1747] tracking-wide">
              {PROJECT_META.sdg} · {PROJECT_META.territory} · Periodo {PROJECT_META.period}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E1B1E] leading-tight">
              {PROJECT_META.projectTitle}
            </h1>
            <p className="text-sm text-[#524B50] max-w-2xl">
              {PROJECT_META.organization}. Registro fechado, monitoreo IA, defensa transnacional y veto comunitario.
            </p>
          </div>

          <div className="pt-4 border-t border-[#F0E9DF] flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-[#6B6369]">
              Corte base del informe: <strong className="text-[#1E1B1E]">{dataset.finance.historicalSnapshotNov2026.dateLabel}</strong> · Periodo visualizado: <strong className="text-[#4A153B]">{period === 'acumulado' ? 'Acumulado 2026–2028' : `Año ${period}`}</strong>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveModule('theory-of-change')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747] transition-colors whitespace-nowrap"
              >
                <span>Explorar Teoría del Cambio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveModule('stress-testing')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#4A153B] text-[#4A153B] hover:bg-[#FAF7F2] transition-colors whitespace-nowrap"
              >
                <span>Abrir Stress Testing Lab</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[240px]">
          <EditorialImage
            src="/src/assets/images/zapotec_embroidery_detail_1796331951567.jpg"
            alt="Detalle macro de bordado floral tradicional zapoteco en seda sobre tela negra"
            className="h-full min-h-[240px] border-0 lg:border-l border-[#E5DDD2]"
          />
        </div>
      </section>

      {/* Distinction Legend */}
      <div className="bg-white border border-[#E5DDD2] px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
        <span className="font-medium text-[#1E1B1E]">
          Convención de veracidad de datos (Informe Visual v4):
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <DataStatusLine status="real_verificado" />
          <DataStatusLine status="meta" />
          <DataStatusLine status="proyeccion" />
          <DataStatusLine status="simulado" />
          <DataStatusLine status="pendiente_captura" />
          <DataStatusLine status="linea_base_pendiente" />
        </div>
      </div>

      {/* Primary KPI Grid (11 Required Indicators) */}
      <section aria-label="Indicadores ejecutivos principales">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            label={period === 'acumulado' ? 'Presupuesto total (2026–2028)' : `Presupuesto planeado (${period})`}
            value={formatMxn(periodBudgetMxn)}
            status="meta"
            unit="MXN"
            period={period === 'acumulado' ? '2026–2028' : period}
            source="Libro presupuestal · Anexo 7"
          />
          <KpiCard
            label="Financiamiento confirmado"
            value={formatMxn(periodConfirmedMxn)}
            status="real_verificado"
            unit={`${formatPct(periodConfirmedPct)} confirmado`}
            period={period === 'acumulado' ? '2026–2028' : period}
            source={dataset.finance.confirmedFunder}
            detail={`Recibido en caja nov-2026: ${formatMxn(dataset.finance.historicalSnapshotNov2026.receivedMxn)} (Aprobado ≠ recibido).`}
          />
          <KpiCard
            label="Financiamiento por procurar"
            value={formatMxn(periodPendingMxn)}
            status="pendiente_captura"
            unit={`${formatPct(periodPendingPct)} por procurar`}
            period={period === 'acumulado' ? '2026–2028' : period}
            source="Hoja de procuración (27 hojas)"
            detail="Brecha crítica concentrada en años 2 y 3."
          />
          <KpiCard
            label="Avance de actividades reportado"
            value={formatPct(dataset.finance.historicalSnapshotNov2026.reportedActivityProgressPct)}
            status="real_verificado"
            unit="% avance"
            period="Corte nov-2026"
            source="Informe Visual p. 11"
            detail={`Ejercido histórico nov-2026: ${formatMxn(dataset.finance.historicalSnapshotNov2026.exercisedMxn)}.`}
          />
          <KpiCard
            label="Beneficiarios directos"
            value={BENEFICIARIES_DATA.direct.toLocaleString('es-MX')}
            status="meta"
            unit="Personas"
            period="2026–2028"
            source="Anexo 1 · Propuesta Técnica"
            detail="Artesanas bordadoras y talleres familiares del Istmo."
          />
          <KpiCard
            label="Beneficiarios indirectos"
            value={BENEFICIARIES_DATA.indirect.toLocaleString('es-MX')}
            status="meta"
            unit="Personas"
            period="2026–2028"
            source="Anexo 1 · Propuesta Técnica"
            detail="Familias y economía comunitaria vinculada."
          />
          <KpiCard
            label="Alcance total del proyecto"
            value={BENEFICIARIES_DATA.totalReach.toLocaleString('es-MX')}
            status="meta"
            unit="Personas"
            period="2026–2028"
            source="Anexo 1 · Propuesta Técnica"
          />
          <KpiCard
            label="Diseños por registrar (Meta)"
            value={`${ops.designs.realCount} / ${ops.designs.target}`}
            status={ops.designs.realCount === 0 ? 'pendiente_captura' : 'real_verificado'}
            unit="Diseños"
            period="2026–2028"
            source="BORDADO-SAFE · p. 8"
            detail={`${ops.designs.testCount} registros piloto simulados activos en laboratorio.`}
          />
          <KpiCard
            label="Guardianas previstas"
            value={
              dataset.guardianasActiveCount !== null
                ? `${dataset.guardianasActiveCount} / 20`
                : 'Pendiente / 20'
            }
            status={dataset.guardianasStatus}
            unit="Guardianas"
            period="2026–2028"
            source="Escuela de Gobernanza · p. 4"
          />
          <KpiCard
            label="Meta de reducción de plagio"
            value="−30%"
            status="linea_base_pendiente"
            unit="% reducción"
            period="Meta 2028"
            source="IA-WATCH · p. 11"
            detail="Línea base se levanta en Año 1; no se inventa."
          />
          <KpiCard
            label="Meta incremento ingreso / taller"
            value="+25%"
            status="linea_base_pendiente"
            unit="% ingreso"
            period="Meta 2028"
            source="Evaluación Económica · p. 4"
            detail="Línea base se levanta en Año 1; no se inventa."
          />
          <KpiCard
            label="Casos legales meta 2028"
            value={`${ops.legal.wonCases} / ${ops.legal.targetWon}`}
            status="meta"
            unit="Casos ganados"
            period="MX · EE. UU. · UE"
            source="Defensa Legal · p. 8"
            detail="1 caso referente externo citado (SECULTA–SHEIN 2025)."
          />
        </div>
      </section>

      {/* Visual Analytics Row 1 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Budget Distribution 53% / 47% */}
        <div className="lg:col-span-6 bg-white border border-[#E5DDD2] p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
                Distribución presupuestaria aprobada
              </h2>
              <p className="text-xs text-[#6B6369] mt-1">
                Libro 2026–2028 · 53% equipo y operación frente a 47% programas
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('finance')}
              className="text-xs font-medium text-[#8E1747] hover:underline whitespace-nowrap"
            >
              Ver finanzas
            </button>
          </div>
          <InteractiveDonutChart
            centerValue={formatMxn(fin.total)}
            centerLabel="Presupuesto total"
            formatValue={(v) => formatMxn(v)}
            segments={[
              {
                label: 'Equipo y operación',
                value: fin.teamOpsMxn,
                color: '#4A153B',
                sublabel: '53% · Coordinación, red jurídica y gobernanza',
              },
              {
                label: 'Programas operativos',
                value: fin.programsMxn,
                color: '#E85D3F',
                sublabel: '47% · BORDADO-SAFE, IA-WATCH y talleres',
              },
            ]}
          />
        </div>

        {/* Confirmed vs Pending Funding */}
        <div className="lg:col-span-6 bg-white border border-[#E5DDD2] p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
                Financiamiento confirmado vs. por procurar
              </h2>
              <p className="text-xs text-[#6B6369] mt-1">
                Confirmado 13.3% (FHI 360) · Brecha pendiente 86.7% · Snapshot nov-2026: $0 recibido
              </p>
            </div>
          </div>
          <InteractiveDonutChart
            centerValue="13.3%"
            centerLabel="Confirmado"
            formatValue={(v) => formatMxn(v)}
            segments={[
              {
                label: 'Confirmado (FHI 360)',
                value: fin.confirmed,
                color: '#8E1747',
                sublabel: 'Aprobado en libro; recibido nov-2026 = $0',
              },
              {
                label: 'Por procurar (Años 1–3)',
                value: fin.pending,
                color: '#E5DDD2',
                sublabel: 'Riesgo crítico si no se cierra para Año 2 y 3',
              },
            ]}
          />
        </div>
      </section>

      {/* Visual Analytics Row 2 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Progress by Component */}
        <div className="lg:col-span-7 bg-white border border-[#E5DDD2] p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
                Avance por componente e indicadores 2028
              </h2>
              <p className="text-xs text-[#6B6369] mt-1">
                Comparativo entre avance reportado real/simulado y meta acumulada a 2028 (% de cumplimiento)
              </p>
            </div>
          </div>
          <InteractiveBarChart
            unit="%"
            formatValue={(v) => `${v.toFixed(1)}`}
            data={[
              {
                label: 'Avance global PDF',
                value: 6.1,
                target: 100,
                color: '#4A153B',
                note: 'Dato real verificado nov-2026',
              },
              {
                label: 'BORDADO-SAFE',
                value: Number(((ops.designs.realCount / 500) * 100).toFixed(1)),
                target: 100,
                color: '#8E1747',
                note: `${ops.designs.realCount} reales / ${ops.designs.testCount} piloto`,
              },
              {
                label: 'IA-WATCH',
                value: ops.iaWatch.verifiedPct > 0 ? 12 : 0,
                target: 100,
                color: '#B51B5B',
                note: 'Línea base plagio en Año 1',
              },
              {
                label: 'Defensa Legal',
                value: Number(((ops.legal.wonCases / 3) * 100).toFixed(1)),
                target: 100,
                color: '#E85D3F',
                note: `${ops.legal.wonCases} de 3 casos meta`,
              },
              {
                label: 'Guardianas',
                value:
                  dataset.guardianasActiveCount !== null
                    ? Number(((dataset.guardianasActiveCount / 20) * 100).toFixed(1))
                    : 0,
                target: 100,
                color: '#D97706',
                note: 'Meta: 20 guardianas activas',
              },
            ]}
          />
        </div>

        {/* Multi-year Plan 2026-2028 & Risk Traffic Light */}
        <div className="lg:col-span-5 bg-white border border-[#E5DDD2] p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
              Proyección 2026–2028 y semáforo de riesgos
            </h2>
            <p className="text-xs text-[#6B6369] mt-1">
              Progresión de talleres (10 → 20 → 30) y brecha de financiamiento por año
            </p>
            <div className="mt-4">
              <TrajectoryComparisonChart
                formatCurrency={(v) => formatMxn(v)}
                points={dataset.finance.yearlyPlan.map((y) => ({
                  period: y.year,
                  confirmed: y.confirmedMxn,
                  pending: y.pendingMxn,
                  workshops: y.workshopsTarget,
                }))}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#F0E9DF]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#1E1B1E] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#8E1747]" />
                <span>Semáforo de riesgos (10 riesgos PDF)</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveModule('risks')}
                className="text-xs text-[#8E1747] hover:underline"
              >
                Abrir matriz
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
              <div className="border border-[#FECACA] bg-[#FEF2F2] py-2 px-2">
                <div className="text-lg font-semibold text-[#991B1B]">{criticalRisks}</div>
                <div className="text-[11px] font-sans text-[#991B1B]">Críticos</div>
              </div>
              <div className="border border-[#FDE68A] bg-[#FFFBEB] py-2 px-2">
                <div className="text-lg font-semibold text-[#92400E]">{mediumRisks}</div>
                <div className="text-[11px] font-sans text-[#92400E]">Medios</div>
              </div>
              <div className="border border-[#BBF7D0] bg-[#F0FDF4] py-2 px-2">
                <div className="text-lg font-semibold text-[#166534]">{lowRisks}</div>
                <div className="text-[11px] font-sans text-[#166534]">Controlados</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Historical Snapshot Warning */}
      <section className="bg-[#FAF7F2] border border-[#D8CCBC] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#8E1747] shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-[#1E1B1E]">
              Aprobado no es recibido (nov-2026: $0 recibido / $0 ejercido)
            </div>
            <p className="text-xs text-[#524B50] mt-0.5">
              Líneas base de ingresos y plagio se levantan en Año 1 y no se inventan.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveModule('monitoring')}
          className="px-3.5 py-2 text-xs font-medium bg-white border border-[#D8CCBC] text-[#1E1B1E] hover:border-[#8E1747] whitespace-nowrap shrink-0"
        >
          Ir a M&E
        </button>
      </section>
    </div>
  );
};
