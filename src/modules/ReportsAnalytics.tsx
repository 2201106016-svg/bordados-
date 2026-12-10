import React from 'react';
import { Download, FileText } from 'lucide-react';
import { PROJECT_META, THEORY_OF_CHANGE_NODES } from '../data/pdfTruth';
import { useProjectStore } from '../hooks/useProjectStore';
import {
  computeFinancialSummary,
  computeOperationalMetrics,
  formatMxn,
  statusLabel,
} from '../utils/calculations';
import { exportCsv, exportExecutivePdf } from '../utils/exportUtils';

const ReportThumbnail: React.FC<{
  kind:
    | 'executive'
    | 'indicators'
    | 'finance'
    | 'risks'
    | 'stress'
    | 'components'
    | 'toc';
  confirmedPct: number;
  criticalCount: number;
  stressCount: number;
}> = ({ kind, confirmedPct, criticalCount, stressCount }) => {
  return (
    <div className="bg-[#FAF7F2] border border-[#E5DDD2] p-2.5 h-20 flex items-center justify-between gap-3">
      {kind === 'executive' && (
        <svg viewBox="0 0 120 40" className="w-full h-full">
          <rect x="4" y="24" width="16" height="12" fill="#4A153B" />
          <rect x="26" y="16" width="16" height="20" fill="#8E1747" />
          <rect x="48" y="8" width="16" height="28" fill="#E85D3F" />
          <text x="72" y="18" fontSize="9" fontWeight="700" fill="#4A153B">
            $1.04M
          </text>
          <text x="72" y="30" fontSize="6" fill="#6B6369">
            4,000 alcance
          </text>
        </svg>
      )}
      {kind === 'indicators' && (
        <svg viewBox="0 0 120 40" className="w-full h-full">
          {[500, 30, 25, 3, 20].map((val, i) => (
            <g key={val}>
              <rect x={6 + i * 22} y="8" width="14" height="24" fill="#EFE8DE" />
              <rect
                x={6 + i * 22}
                y={26 - (i === 0 ? 4 : 0)}
                width="14"
                height={i === 0 ? 6 : 3}
                fill="#8E1747"
              />
            </g>
          ))}
        </svg>
      )}
      {kind === 'finance' && (
        <svg viewBox="0 0 120 40" className="w-full h-full">
          <rect x="4" y="12" width="112" height="12" fill="#E5DDD2" />
          <rect
            x="4"
            y="12"
            width={Math.max(8, (112 * confirmedPct) / 100)}
            height="12"
            fill="#4A153B"
          />
          <text x="4" y="35" fontSize="6.5" fontWeight="600" fill="#4A153B">
            {confirmedPct.toFixed(1)}% conf.
          </text>
          <text x="116" y="35" textAnchor="end" fontSize="6.5" fill="#B83B20">
            {(100 - confirmedPct).toFixed(1)}% por procurar
          </text>
        </svg>
      )}
      {kind === 'risks' && (
        <svg viewBox="0 0 120 40" className="w-full h-full">
          {[0, 1, 2, 3, 4].map((c) =>
            [0, 1, 2].map((r) => (
              <rect
                key={`${c}-${r}`}
                x={8 + c * 11}
                y={6 + r * 10}
                width="9"
                height="8"
                fill={c >= 3 && r === 0 ? '#991B1B' : c >= 2 ? '#E85D3F' : '#E5DDD2'}
              />
            ))
          )}
          <text x="72" y="19" fontSize="9" fontWeight="700" fill="#991B1B">
            {criticalCount} críticos
          </text>
          <text x="72" y="29" fontSize="6" fill="#6B6369">
            10 riesgos PDF
          </text>
        </svg>
      )}
      {kind === 'stress' && (
        <svg viewBox="0 0 120 40" className="w-full h-full">
          <polyline
            points="6,30 26,24 44,28 64,14 84,18 112,8"
            fill="none"
            stroke="#8E1747"
            strokeWidth="2"
          />
          <circle cx="64" cy="14" r="2.5" fill="#E85D3F" />
          <text x="6" y="12" fontSize="6.5" fontWeight="600" fill="#4A153B">
            {stressCount} corridas · A–F
          </text>
        </svg>
      )}
      {kind === 'components' && (
        <svg viewBox="0 0 120 40" className="w-full h-full">
          {[14, 24, 18, 22].map((w, idx) => (
            <g key={idx}>
              <rect x="6" y={5 + idx * 8.5} width="108" height="5" fill="#EFE8DE" />
              <rect x="6" y={5 + idx * 8.5} width={w} height="5" fill="#4A153B" />
            </g>
          ))}
        </svg>
      )}
      {kind === 'toc' && (
        <svg viewBox="0 0 120 40" className="w-full h-full">
          {[12, 34, 56, 78, 100].map((cx, i) => (
            <g key={cx}>
              <circle
                cx={cx}
                cy="20"
                r="6"
                fill={i === 4 ? '#E85D3F' : '#4A153B'}
              />
              {i < 4 && (
                <line
                  x1={cx + 6}
                  y1="20"
                  x2={cx + 16}
                  y2="20"
                  stroke="#8E1747"
                  strokeWidth="1.2"
                />
              )}
            </g>
          ))}
        </svg>
      )}
    </div>
  );
};

export const ReportsAnalytics: React.FC = () => {
  const { dataset, period, localityFilter, role } = useProjectStore();
  const fin = computeFinancialSummary(dataset);
  const ops = computeOperationalMetrics(dataset);
  const generatedAt = new Date().toISOString();

  const criticalCount = dataset.risks.filter(
    (r) => r.probability * r.impact >= 16
  ).length;

  const metaLines = [
    `Proyecto: ${PROJECT_META.projectTitle} (${PROJECT_META.period})`,
    `Organizacion: ${PROJECT_META.organization}`,
    `Generado: ${generatedAt} | Periodo filtro: ${period} | Localidad: ${localityFilter} | Rol: ${role}`,
    `Origen de datos: Hoja de procuracion (27 hojas), Anexo 1 FHI 360/USAID, Anexo 7 y captura operativa PDH.`,
  ];

  const handleDownloadExecutivePdf = () => {
    exportExecutivePdf(
      `PDH_Reporte_Ejecutivo_${period}.pdf`,
      'PDH PROJECT INTELLIGENCE - Reporte Ejecutivo',
      metaLines,
      [
        {
          heading: '1. Resumen Financiero (Libro 2026-2028)',
          lines: [
            `Presupuesto total aprobado: ${formatMxn(fin.total)} (53% equipo/operacion, 47% programas).`,
            `Financiamiento confirmado: ${formatMxn(fin.confirmed)} (${fin.confirmedPct.toFixed(1)}%, FHI 360).`,
            `Financiamiento por procurar: ${formatMxn(fin.pending)} (${fin.pendingPct.toFixed(1)}%).`,
            `Snapshot historico nov-2026: Recibido $0 | Ejercido $0 | Avance actividades 6.1%.`,
            `Actuales registrados: Recibido ${formatMxn(fin.received)} | Ejercido ${formatMxn(fin.exercised)}.`,
          ],
        },
        {
          heading: '2. Poblacion e Indicadores Clave 2028',
          lines: [
            `Beneficiarios directos: 800 | Indirectos: 3,200 | Alcance total: 4,000.`,
            `BORDADO-SAFE: ${ops.designs.realCount} reales / ${ops.designs.testCount} simulados (Meta: 500 disenos).`,
            `IA-WATCH: ${ops.iaWatch.totalMatches} coincidencias | ${ops.iaWatch.confirmedPlagiarism} confirmadas por humano (Meta: -30% plagio, linea base Ano 1).`,
            `Defensa Legal: ${ops.legal.wonCases} ganados de 3 meta (MX / EE. UU. / UE).`,
            `Guardianas activas: ${dataset.guardianasActiveCount ?? 'Pendiente de captura'} de 20 meta.`,
          ],
        },
        {
          heading: '3. Matriz de Riesgos Prioritarios',
          lines: dataset.risks
            .slice(0, 6)
            .map(
              (r) =>
                `- [${r.state}] ${r.title} (P:${r.probability} x I:${r.impact}) -> ${r.mitigation}`
            ),
        },
      ]
    );
  };

  const handleExportIndicatorsCsv = () => {
    exportCsv(
      `PDH_Indicadores_${period}.csv`,
      [
        'ID',
        'Indicador',
        'Definicion',
        'Formula',
        'Unidad',
        'Linea Base',
        'Estatus Linea Base',
        'Meta 2028',
        'Resultado Actual',
        'Estatus Actual',
        'Periodicidad',
        'Responsable',
        'Fuente Verificacion',
        'Periodo Filtro',
        'Generado',
      ],
      dataset.indicators.map((ind) => [
        ind.id,
        ind.name,
        ind.definition,
        ind.formula,
        ind.unit,
        ind.baseline,
        statusLabel(ind.baselineStatus),
        ind.targetLabel,
        ind.currentValue ?? 'Pendiente',
        statusLabel(ind.currentStatus),
        ind.periodicity,
        ind.responsible,
        ind.verificationSource,
        period,
        generatedAt,
      ])
    );
  };

  const handleExportFinance = () => {
    exportCsv(
      `PDH_Finanzas_${period}.csv`,
      ['Concepto', 'Monto MXN', 'Porcentaje', 'Estatus', 'Fuente / Nota', 'Generado'],
      [
        ['Presupuesto aprobado total (2026-2028)', fin.total, '100.0%', 'Meta', 'Anexo 7', generatedAt],
        ['Financiamiento confirmado', fin.confirmed, `${fin.confirmedPct.toFixed(1)}%`, 'Dato real verificado', dataset.finance.confirmedFunder, generatedAt],
        ['Financiamiento por procurar', fin.pending, `${fin.pendingPct.toFixed(1)}%`, 'Pendiente de captura', 'Brecha años 1-3', generatedAt],
        ['Equipo y operación (53%)', fin.teamOpsMxn, '53.0%', 'Meta', 'Distribución presupuestal', generatedAt],
        ['Programas (47%)', fin.programsMxn, '47.0%', 'Meta', 'Distribución presupuestal', generatedAt],
        ['Recibido histórico nov-2026', 0, '0.0%', 'Dato real verificado', 'Snapshot PDF nov-2026', generatedAt],
        ['Ejercido histórico nov-2026', 0, '0.0%', 'Dato real verificado', 'Snapshot PDF nov-2026', generatedAt],
        ['Recibido actual', fin.received, '', statusLabel(dataset.finance.currentActuals.status), dataset.finance.currentActuals.updatedBy, generatedAt],
        ['Ejercido actual', fin.exercised, `${fin.executionVsApprovedPct.toFixed(2)}%`, statusLabel(dataset.finance.currentActuals.status), dataset.finance.currentActuals.updatedBy, generatedAt],
      ]
    );
  };

  const handleExportRisks = () => {
    exportCsv(
      `PDH_Riesgos_${period}.csv`,
      ['ID', 'Riesgo', 'Categoria', 'Probabilidad', 'Impacto', 'Nivel', 'Componente', 'Mitigacion', 'Responsable', 'Estado', 'Generado'],
      dataset.risks.map((r) => [
        r.id,
        r.title,
        r.category,
        r.probability,
        r.impact,
        r.probability * r.impact,
        r.affectedComponent,
        r.mitigation,
        r.responsible,
        r.state,
        generatedAt,
      ])
    );
  };

  const handleExportStressRuns = () => {
    exportExecutivePdf(
      `PDH_Stress_Testing_Report_${period}.pdf`,
      'PDH - Reporte de Pruebas de Estres y Simulacion',
      metaLines,
      dataset.stressRuns.length > 0
        ? dataset.stressRuns.slice(0, 8).map((run) => ({
            heading: `Prueba ${run.config.moduleKey.toUpperCase()} (${run.config.methodology} - ${run.config.preset})`,
            lines: [
              `Fecha: ${run.runAtIso} | Resistencia operativa: ${run.capacityScorePct}%`,
              `Resumen: ${run.breakingPointSummary}`,
              ...run.metrics.map((m) => `  * ${m.label}: ${m.value} ${m.unit} [${m.status}]`),
            ],
          }))
        : [
            {
              heading: 'Sin ejecuciones guardadas en sesion',
              lines: ['Ejecuta pruebas en el modulo 12 (Stress Testing Lab) para incluir trazas detalladas.'],
            },
          ]
    );
  };

  const handleExportComponentProgress = () => {
    exportCsv(
      `PDH_Avance_Componentes_${period}.csv`,
      ['Componente', 'Meta 2028', 'Avance Actual / Simulado', 'Estatus', 'Periodo', 'Fuente'],
      [
        ['Avance global proyecto (nov-2026)', '100%', '6.1%', 'Dato real verificado', period, 'Informe Visual p. 11'],
        ['BORDADO-SAFE', '500 diseños', `${ops.designs.realCount} reales / ${ops.designs.testCount} piloto`, 'Pendiente de captura', period, 'Repositorio BORDADO-SAFE'],
        ['IA-WATCH', '-30% plagio digital', `${ops.iaWatch.confirmedPlagiarism} alertas confirmadas`, 'Línea base por levantar', period, 'IA-WATCH'],
        ['Defensa Legal', '3 casos ganados', `${ops.legal.wonCases} ganados`, 'Dato real verificado', period, 'Pipeline Jurídico'],
        ['Gobernanza Comunitaria', '20 guardianas activas', `${dataset.guardianasActiveCount ?? 'Pendiente'}`, statusLabel(dataset.guardianasStatus), period, 'Escuela de Gobernanza'],
      ]
    );
  };

  const handleExportTocPdf = () => {
    exportExecutivePdf(
      `PDH_Teoria_del_Cambio_${period}.pdf`,
      'PDH - Informe de Teoria del Cambio (2026-2028)',
      metaLines,
      THEORY_OF_CHANGE_NODES.map((node) => ({
        heading: `${node.stage.toUpperCase()} - ${node.title}`,
        lines: [
          node.summary,
          `Responsable: ${node.responsible} | Estatus: ${statusLabel(node.progressStatus)}`,
          `Indicadores: ${node.indicators.join('; ')}`,
          `Riesgo de ruptura: ${node.failureEffect}`,
        ],
      }))
    );
  };

  const reports = [
    {
      kind: 'executive' as const,
      title: 'PDF Ejecutivo Integral',
      description: 'Resumen de KPIs financieros, población y riesgos críticos.',
      format: 'PDF',
      onExport: handleDownloadExecutivePdf,
    },
    {
      kind: 'indicators' as const,
      title: 'Excel / CSV de Indicadores M&E',
      description: 'Fichas con fórmula, línea base y meta 2028.',
      format: 'CSV (UTF-8)',
      onExport: handleExportIndicatorsCsv,
    },
    {
      kind: 'finance' as const,
      title: 'Reporte Financiero (Libro 2026–2028)',
      description: 'Aprobado, confirmado (13.3%), por procurar (86.7%) y caja.',
      format: 'CSV (UTF-8)',
      onExport: handleExportFinance,
    },
    {
      kind: 'risks' as const,
      title: 'Reporte de Riesgos',
      description: 'Matriz P×I con medidas de mitigación y responsables.',
      format: 'CSV (UTF-8)',
      onExport: handleExportRisks,
    },
    {
      kind: 'stress' as const,
      title: 'Reporte de Pruebas de Estrés',
      description: 'Resultados del laboratorio A–F y propagación de fallos.',
      format: 'PDF',
      onExport: handleExportStressRuns,
    },
    {
      kind: 'components' as const,
      title: 'Informe de Avance por Componente',
      description: 'BORDADO-SAFE, IA-WATCH, Defensa Legal y Gobernanza.',
      format: 'CSV (UTF-8)',
      onExport: handleExportComponentProgress,
    },
    {
      kind: 'toc' as const,
      title: 'Informe de Teoría del Cambio',
      description: 'Cadena causal completa, dependencias y rupturas.',
      format: 'PDF',
      onExport: handleExportTocPdf,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E5DDD2] p-6">
        <div className="text-xs font-medium text-[#8E1747]">
          13 · Reports & Analytics (Exportación auditable)
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B1E] mt-1">
          Generación de reportes ejecutivos y técnicos
        </h1>
        <p className="text-xs text-[#524B50] mt-1">
          Descargas con fecha, periodo activo (<strong className="text-[#1E1B1E]">{period}</strong>), filtros y origen de datos.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {reports.map((rep) => (
          <div
            key={rep.title}
            className="bg-white border border-[#E5DDD2] p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-[#8E1747] font-mono font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{rep.format}</span>
                </span>
                <span>{period}</span>
              </div>

              <ReportThumbnail
                kind={rep.kind}
                confirmedPct={fin.confirmedPct}
                criticalCount={criticalCount}
                stressCount={dataset.stressRuns.length}
              />

              <div>
                <h2 className="font-serif text-lg font-semibold text-[#1E1B1E]">
                  {rep.title}
                </h2>
                <p className="text-xs text-[#524B50] mt-1">{rep.description}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={rep.onExport}
              className="w-full py-2 px-3 bg-[#4A153B] text-white text-xs font-medium hover:bg-[#8E1747] flex items-center justify-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar {rep.format}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
