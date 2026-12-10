import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useProjectStore } from '../hooks/useProjectStore';
import { pdhApi } from '../services/api';
import type { RiskItem } from '../types/pdh';

export const RiskIntelligence: React.FC = () => {
  const { dataset, role, applyDataset, notifyError } = useProjectStore();
  const isExposureMode = role === 'Consulta ejecutiva';
  const [selectedRisk, setSelectedRisk] = useState<RiskItem>(dataset.risks[0]);
  const [prob, setProb] = useState(selectedRisk.probability);
  const [imp, setImp] = useState(selectedRisk.impact);
  const [mitigation, setMitigation] = useState(selectedRisk.mitigation);
  const [state, setState] = useState<RiskItem['state']>(selectedRisk.state);

  const selectForEdit = (r: RiskItem) => {
    setSelectedRisk(r);
    setProb(r.probability);
    setImp(r.impact);
    setMitigation(r.mitigation);
    setState(r.state);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await pdhApi.updateRisk(role, selectedRisk.id, {
        probability: prob,
        impact: imp,
        mitigation,
        state,
      });
      applyDataset(res.dataset, 'Evaluación de riesgo actualizada.');
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al actualizar riesgo.');
    }
  };

  const cellColor = (p: number, i: number) => {
    const score = p * i;
    if (score >= 16) return 'bg-[#991B1B] text-white';
    if (score >= 9) return 'bg-[#E85D3F]/85 text-white';
    if (score >= 5) return 'bg-[#FDE68A] text-[#1E1B1E]';
    return 'bg-[#F3EDE3] text-[#524B50]';
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E5DDD2] p-6">
        <div className="text-xs font-medium text-[#8E1747]">
          11 · Risk Intelligence (Supuestos, factores externos y riesgos de la teoría)
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B1E] mt-1">
          Matriz interactiva de riesgos operativos, financieros y de impacto
        </h1>
        <p className="text-sm text-[#524B50] mt-1">
          Evaluación en tiempo real de los 10 riesgos identificados en el documento base (probabilidad × impacto).
        </p>
      </div>

      {/* Heatmap + Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white border border-[#E5DDD2] p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
            Matriz de calor (Probabilidad × Impacto)
          </h2>
          <div className="space-y-1">
            {[5, 4, 3, 2, 1].map((p) => (
              <div key={p} className="grid grid-cols-6 gap-1 text-xs">
                <div className="flex items-center justify-end pr-2 font-mono text-[#6B6369]">
                  P{p}
                </div>
                {[1, 2, 3, 4, 5].map((i) => {
                  const matches = dataset.risks.filter(
                    (r) => r.probability === p && r.impact === i
                  );
                  return (
                    <div
                      key={`${p}-${i}`}
                      className={`h-14 p-1.5 border border-white flex flex-col justify-between ${cellColor(
                        p,
                        i
                      )}`}
                    >
                      <span className="font-mono text-[10px] opacity-80">
                        {p * i}
                      </span>
                      {matches.length > 0 && (
                        <button
                          type="button"
                          onClick={() => selectForEdit(matches[0])}
                          className="text-left font-mono text-[11px] font-semibold underline truncate"
                        >
                          {matches.length} riesgo(s)
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="grid grid-cols-6 gap-1 text-center font-mono text-[11px] text-[#6B6369] pt-1">
              <div />
              <div>I1</div>
              <div>I2</div>
              <div>I3</div>
              <div>I4</div>
              <div>I5</div>
            </div>
          </div>
        </div>

        {isExposureMode ? (
          <div className="lg:col-span-6 bg-white border border-[#E5DDD2] p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8E1747]">
              <AlertTriangle className="w-4 h-4" />
              <span>Detalle de riesgo · {selectedRisk.id}</span>
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#1E1B1E]">
              {selectedRisk.title}
            </h3>
            <div className="grid grid-cols-3 gap-3 font-mono tabular-nums text-center">
              <div className="border border-[#E5DDD2] bg-[#FAF7F2] p-3">
                <div className="text-xl font-semibold text-[#4A153B]">{selectedRisk.probability}/5</div>
                <div className="font-sans text-[11px] text-[#6B6369]">Probabilidad</div>
              </div>
              <div className="border border-[#E5DDD2] bg-[#FAF7F2] p-3">
                <div className="text-xl font-semibold text-[#8E1747]">{selectedRisk.impact}/5</div>
                <div className="font-sans text-[11px] text-[#6B6369]">Impacto</div>
              </div>
              <div className="border border-[#E5DDD2] bg-[#FAF7F2] p-3">
                <div className="text-xl font-semibold text-[#991B1B]">{selectedRisk.probability * selectedRisk.impact}/25</div>
                <div className="font-sans text-[11px] text-[#6B6369]">{selectedRisk.state}</div>
              </div>
            </div>
            <p className="text-xs text-[#524B50]">
              <strong className="text-[#1E1B1E]">Mitigación:</strong> {selectedRisk.mitigation}
            </p>
          </div>
        ) : (
        <form
          onSubmit={handleSave}
          className="lg:col-span-6 bg-white border border-[#E5DDD2] p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8E1747]">
            <AlertTriangle className="w-4 h-4" />
            <span>Evaluar riesgo seleccionado · {selectedRisk.id}</span>
          </div>
          <h3 className="font-serif text-lg font-semibold text-[#1E1B1E]">
            {selectedRisk.title}
          </h3>
          <div className="text-xs text-[#6B6369]">
            Componente afectado: <strong className="text-[#1E1B1E]">{selectedRisk.affectedComponent}</strong> · Responsable: {selectedRisk.responsible}
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-medium text-[#524B50] mb-1">
                Probabilidad (1–5)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={prob}
                onChange={(e) => setProb(Number(e.target.value) as RiskItem['probability'])}
                className="w-full border border-[#D8CCBC] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-[#524B50] mb-1">
                Impacto (1–5)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={imp}
                onChange={(e) => setImp(Number(e.target.value) as RiskItem['impact'])}
                className="w-full border border-[#D8CCBC] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-[#524B50] mb-1">Estado</label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value as RiskItem['state'])}
                className="w-full border border-[#D8CCBC] px-2.5 py-2 bg-white"
              >
                <option value="Crítico">Crítico</option>
                <option value="Activo">Activo</option>
                <option value="En mitigación">En mitigación</option>
                <option value="Monitoreo">Monitoreo</option>
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-medium text-[#524B50] mb-1">
              Medida de mitigación
            </label>
            <textarea
              rows={3}
              value={mitigation}
              onChange={(e) => setMitigation(e.target.value)}
              className="w-full border border-[#D8CCBC] px-3 py-2"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747]"
          >
            Guardar evaluación de riesgo (Nivel: {prob * imp}/25)
          </button>
        </form>
        )}
      </div>

      {/* Full Risks Table */}
      <section className="bg-white border border-[#E5DDD2] p-6">
        <h2 className="font-serif text-xl font-semibold text-[#1E1B1E] mb-4">
          Catálogo completo de riesgos (PDF + operativos)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5DDD2] text-[#6B6369]">
                <th className="py-2 pr-3 font-semibold">Riesgo</th>
                <th className="py-2 pr-3 font-semibold">Componente</th>
                <th className="py-2 pr-3 font-semibold">P × I</th>
                <th className="py-2 pr-3 font-semibold">Mitigación</th>
                <th className="py-2 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DF]">
              {dataset.risks.map((r) => {
                const score = r.probability * r.impact;
                return (
                  <tr
                    key={r.id}
                    onClick={() => selectForEdit(r)}
                    className={`cursor-pointer hover:bg-[#FAF7F2] ${
                      selectedRisk.id === r.id ? 'bg-[#FAF7F2]' : ''
                    }`}
                  >
                    <td className="py-3 pr-3 font-medium text-[#1E1B1E] max-w-xs">
                      {r.title}
                    </td>
                    <td className="py-3 pr-3 text-[#524B50]">{r.affectedComponent}</td>
                    <td className="py-3 pr-3 font-mono font-semibold">
                      {r.probability}×{r.impact} = {score}
                    </td>
                    <td className="py-3 pr-3 text-[#524B50] max-w-md">{r.mitigation}</td>
                    <td className="py-3 font-semibold text-[#4A153B]">{r.state}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
