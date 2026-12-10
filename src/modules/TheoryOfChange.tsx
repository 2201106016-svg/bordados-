import React, { useState } from 'react';
import { ArrowDown, AlertTriangle, CheckCircle2, Link2Off } from 'lucide-react';
import { THEORY_OF_CHANGE_NODES } from '../data/pdfTruth';
import type { TocNode, TocStage } from '../types/pdh';
import { DataStatusLine } from '../components/ui/DataBadge';

const STAGE_LABELS: Record<TocStage, { label: string; color: string }> = {
  problema: { label: '01 · Problema Central', color: '#2C0922' },
  actividades: { label: '02 · Actividades / Intervenciones', color: '#4A153B' },
  outputs: { label: '03 · Outputs (Productos)', color: '#8E1747' },
  outcomes: { label: '04 · Outcomes (Resultados)', color: '#B51B5B' },
  cambio_esperado: { label: '05 · Cambio Esperado', color: '#E85D3F' },
  impacto: { label: '06 · Impacto 2028', color: '#1E1B1E' },
};

const STAGES_ORDER: TocStage[] = [
  'problema',
  'actividades',
  'outputs',
  'outcomes',
  'cambio_esperado',
  'impacto',
];

export const TheoryOfChange: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<TocNode>(
    THEORY_OF_CHANGE_NODES[1]
  );
  const [brokenNodeId, setBrokenNodeId] = useState<string | null>(null);

  const isBrokenDownstream = (node: TocNode): boolean => {
    if (!brokenNodeId) return false;
    if (node.id === brokenNodeId) return true;
    const visited = new Set<string>();
    const checkDeps = (deps: string[]): boolean => {
      for (const dep of deps) {
        if (dep === brokenNodeId) return true;
        if (!visited.has(dep)) {
          visited.add(dep);
          const parent = THEORY_OF_CHANGE_NODES.find((n) => n.id === dep);
          if (parent && checkDeps(parent.dependencies)) return true;
        }
      }
      return false;
    };
    return checkDeps(node.dependencies);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-[#E5DDD2] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#8E1747]">
            Motor causal interactivo · Informe Visual pp. 10–12
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B1E] mt-1">
            Si hacemos esto, cambia esto
          </h1>
          <p className="text-sm text-[#524B50] mt-1 max-w-3xl">
            Haz clic en cualquier eslabón para inspeccionar indicadores, responsables, recursos, evidencias y qué ocurre si ese eslabón falla en la cadena causal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              setBrokenNodeId((prev) =>
                prev === selectedNode.id ? null : selectedNode.id
              )
            }
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
              brokenNodeId === selectedNode.id
                ? 'bg-[#991B1B] text-white border-[#991B1B]'
                : 'bg-white text-[#991B1B] border-[#FECACA] hover:bg-[#FEF2F2]'
            }`}
          >
            <Link2Off className="w-3.5 h-3.5" />
            <span>
              {brokenNodeId === selectedNode.id
                ? 'Restaurar eslabón seleccionado'
                : 'Simular fallo en este eslabón'}
            </span>
          </button>
          {brokenNodeId && (
            <button
              type="button"
              onClick={() => setBrokenNodeId(null)}
              className="px-3 py-2 text-xs font-medium border border-[#E5DDD2] bg-[#FAF7F2] text-[#1E1B1E]"
            >
              Limpiar simulación
            </button>
          )}
        </div>
      </div>

      {/* Main Split: Chain Canvas + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Causal Chain */}
        <div className="lg:col-span-7 space-y-3">
          {STAGES_ORDER.map((stage, sIdx) => {
            const nodes = THEORY_OF_CHANGE_NODES.filter(
              (n) => n.stage === stage
            );
            const meta = STAGE_LABELS[stage];
            return (
              <React.Fragment key={stage}>
                <div className="bg-white border border-[#E5DDD2] p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="text-xs font-semibold tracking-wide"
                      style={{ color: meta.color }}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-[#6B6369]">
                      {nodes.length} {nodes.length === 1 ? 'nodo' : 'nodos'}
                    </span>
                  </div>

                  <div
                    className={`grid gap-3 ${
                      nodes.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {nodes.map((node) => {
                      const isSelected = selectedNode.id === node.id;
                      const isDirectlyBroken = brokenNodeId === node.id;
                      const isAffected = !isDirectlyBroken && isBrokenDownstream(node);

                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => setSelectedNode(node)}
                          className={`text-left p-3.5 border transition-colors ${
                            isDirectlyBroken
                              ? 'bg-[#FEF2F2] border-[#DC2626]'
                              : isAffected
                                ? 'bg-[#FFFBEB] border-[#D97706]'
                                : isSelected
                                  ? 'bg-[#FAF7F2] border-[#4A153B]'
                                  : 'bg-white border-[#E5DDD2] hover:border-[#8E1747]/50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-[#1E1B1E] leading-snug">
                              {node.title}
                            </span>
                            {isDirectlyBroken && (
                              <span className="text-[10px] font-semibold text-[#991B1B] shrink-0">
                                FALLO ACTIVO
                              </span>
                            )}
                            {isAffected && (
                              <span className="text-[10px] font-semibold text-[#92400E] shrink-0">
                                BLOQUEADO
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#6B6369] mt-1.5 line-clamp-2 leading-relaxed">
                            {node.summary}
                          </p>
                          <div className="mt-2.5 pt-2 border-t border-[#F0E9DF] flex items-center justify-between text-[11px] text-[#524B50]">
                            <span>
                              Avance:{' '}
                              <strong className="font-mono tabular-nums">
                                {node.progressPercent !== null
                                  ? `${node.progressPercent}%`
                                  : 'Pendiente'}
                              </strong>
                            </span>
                            <span className="text-[#8E1747] font-medium">
                              Inspeccionar
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                {sIdx < STAGES_ORDER.length - 1 && (
                  <div className="flex justify-center py-0.5">
                    <ArrowDown className="w-4 h-4 text-[#8E1747]" />
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {/* Causal Justification Banner */}
          <div className="bg-[#2C0922] text-white p-5">
            <div className="text-xs uppercase tracking-widest text-[#E85D3F] font-semibold">
              Justificación causal (Informe Visual p. 10)
            </div>
            <p className="font-serif text-base mt-2 leading-relaxed text-white/95">
              “Sin prueba fechada no hay retiro; sin detección no hay caso; sin caso no hay precedente; sin precedente ni trazabilidad, el precio artesanal no se defiende. Cada eslabón necesita el anterior.”
            </p>
          </div>
        </div>

        {/* Detail Inspector */}
        <aside className="lg:col-span-5 bg-white border border-[#E5DDD2] p-6 lg:sticky lg:top-20 space-y-5">
          <div>
            <div className="text-xs font-medium text-[#8E1747]">
              {STAGE_LABELS[selectedNode.stage].label}
            </div>
            <h2 className="font-serif text-xl font-semibold text-[#1E1B1E] mt-1">
              {selectedNode.title}
            </h2>
            <p className="text-xs text-[#524B50] mt-2 leading-relaxed">
              {selectedNode.summary}
            </p>
            <div className="mt-3">
              <DataStatusLine
                status={selectedNode.progressStatus}
                source={selectedNode.evidence}
              />
            </div>
          </div>

          {brokenNodeId && (
            <div
              className={`p-3.5 border text-xs leading-relaxed ${
                brokenNodeId === selectedNode.id || isBrokenDownstream(selectedNode)
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
              }`}
            >
              <div className="font-semibold flex items-center gap-1.5 mb-1">
                {brokenNodeId === selectedNode.id ||
                isBrokenDownstream(selectedNode) ? (
                  <>
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Impacto de ruptura en cadena causal</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Eslabón previo al punto de fallo</span>
                  </>
                )}
              </div>
              {brokenNodeId === selectedNode.id
                ? selectedNode.failureEffect
                : isBrokenDownstream(selectedNode)
                  ? `Este eslabón queda comprometido porque depende de un nodo interrumpido aguas arriba.`
                  : 'Este nodo opera antes del eslabón fallido, pero su output no logra escalar hacia impacto.'}
            </div>
          )}

          <dl className="divide-y divide-[#F0E9DF] text-xs">
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Indicadores asociados</dt>
              <dd className="text-[#524B50] mt-1">
                <ul className="list-disc pl-4 space-y-0.5">
                  {selectedNode.indicators.map((ind) => (
                    <li key={ind}>{ind}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Actividades relacionadas</dt>
              <dd className="text-[#524B50] mt-1">
                {selectedNode.relatedActivities.join(' · ')}
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Responsable</dt>
              <dd className="text-[#524B50] mt-1">{selectedNode.responsible}</dd>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Recursos necesarios</dt>
              <dd className="text-[#524B50] mt-1">{selectedNode.requiredResources}</dd>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Dependencias aguas arriba</dt>
              <dd className="text-[#524B50] mt-1">
                {selectedNode.dependencies.length > 0
                  ? selectedNode.dependencies
                      .map(
                        (id) =>
                          THEORY_OF_CHANGE_NODES.find((n) => n.id === id)?.title || id
                      )
                      .join(' → ')
                  : 'Nodo raíz del diagnóstico'}
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Riesgos asociados</dt>
              <dd className="text-[#991B1B] mt-1">
                <ul className="list-disc pl-4 space-y-0.5">
                  {selectedNode.risks.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Evidencia y fuente</dt>
              <dd className="text-[#524B50] mt-1">{selectedNode.evidence}</dd>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#1E1B1E]">Resultado esperado</dt>
              <dd className="text-[#1E1B1E] font-medium mt-1">
                {selectedNode.expectedResult}
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="font-semibold text-[#991B1B]">
                ¿Qué sucede si este eslabón no funciona?
              </dt>
              <dd className="text-[#524B50] mt-1">{selectedNode.failureEffect}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
};
