import React, { useState } from 'react';
import { Calendar, Languages, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useProjectStore } from '../hooks/useProjectStore';
import { pdhApi } from '../services/api';
import { GoalProgressBar, KpiCard } from '../components/ui/DataBadge';

export const CommunityGovernance: React.FC = () => {
  const { dataset, role, applyDataset, notifyError } = useProjectStore();
  const isExposureMode = role === 'Consulta ejecutiva';

  const [guardianasInput, setGuardianasInput] = useState<string>(
    dataset.guardianasActiveCount !== null
      ? String(dataset.guardianasActiveCount)
      : ''
  );
  const [quorumMap, setQuorumMap] = useState<Record<string, number>>({});

  const activeGuardianasNum = dataset.guardianasActiveCount ?? 0;
  const approvedLicenses = dataset.governanceDecisions.filter(
    (g) => g.category === 'licencia' && g.vetoStatus === 'aprobado_asamblea'
  ).length;
  const vetoedCount = dataset.governanceDecisions.filter(
    (g) => g.vetoStatus === 'vetado_comunidad'
  ).length;

  const primaryDecision = dataset.governanceDecisions[0];

  const handleSaveGuardianas = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = guardianasInput.trim() === '' ? null : Number(guardianasInput);
    try {
      const res = await pdhApi.updateGuardianasCount(role, parsed);
      applyDataset(res.dataset, 'Registro de guardianas activas actualizado.');
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al actualizar guardianas.');
    }
  };

  const handleVoteAction = async (
    decisionId: string,
    vetoStatus:
      | 'aprobado_asamblea'
      | 'vetado_comunidad'
      | 'en_deliberacion'
      | 'requiere_consulta',
    defaultQuorum: number,
    assemblyDate: string
  ) => {
    const quorumParticipants = quorumMap[decisionId] ?? defaultQuorum;
    try {
      const res = await pdhApi.updateGovernanceDecision(role, decisionId, {
        vetoStatus,
        quorumParticipants,
        assemblyDate,
      });
      applyDataset(
        res.dataset,
        `Resolución registrada: ${vetoStatus} (Quórum: ${quorumParticipants}).`
      );
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error en deliberación.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-[#2C0922] text-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-[#E85D3F]">
            Base transversal · Gobernanza Comunitaria
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">
            Asamblea Comunitaria con veto vinculante
          </h1>
          <p className="text-xs text-white/80 mt-1">
            Rendición bilingüe español–diidxazá. Ninguna licencia o litigio procede sin quórum de Asamblea.
          </p>
        </div>
        <div className="bg-white/10 border border-white/15 px-4 py-2.5 text-xs flex items-center gap-2 shrink-0">
          <Languages className="w-4 h-4 text-[#E85D3F]" />
          <span>Español ↔ Diidxazá (Zapoteco)</span>
        </div>
      </div>

      {/* KPIs + Goal Progress */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Guardianas activas"
          value={
            dataset.guardianasActiveCount !== null
              ? `${dataset.guardianasActiveCount} / 20`
              : '0 / 20'
          }
          status={dataset.guardianasStatus}
          source="Escuela de Gobernanza"
        />
        <KpiCard
          label="Licencias aprobadas"
          value={String(approvedLicenses)}
          status={approvedLicenses > 0 ? 'real_verificado' : 'pendiente_captura'}
          source="Asamblea Comunitaria"
        />
        <KpiCard
          label="Decisiones en acta"
          value={String(dataset.governanceDecisions.length)}
          status="real_verificado"
          source="Libro bilingüe"
        />
        <KpiCard
          label="Vetos comunitarios"
          value={String(vetoedCount)}
          status="real_verificado"
          source="Mecanismo vinculante"
        />
      </div>

      <GoalProgressBar
        label="Meta 2028 · Guardianas activas en Escuela de Gobernanza"
        current={dataset.guardianasActiveCount}
        target={20}
        unit="guardianas"
        status={dataset.guardianasStatus}
        note="Convocatoria inicial abierta en comunidades del Istmo"
      />

      {/* Visual Organigram */}
      <section className="bg-white border border-[#E5DDD2] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
              Organigrama de gobernanza comunitaria
            </h2>
            <p className="text-xs text-[#6B6369]">
              Autoridad máxima arriba con botón de veto visible, dirección debajo y 20 guardianas en territorio.
            </p>
          </div>
          <div className="text-xs font-mono text-[#4A153B]">
            Sin aprobación automática
          </div>
        </div>

        <div className="flex flex-col items-center space-y-4">
          {/* Level 1: Asamblea Comunitaria + Veto Button */}
          <div className="w-full max-w-2xl bg-[#4A153B] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-[#E85D3F] font-semibold">
                Autoridad máxima · Nivel 1
              </div>
              <div className="font-serif text-xl font-semibold">
                Asamblea Comunitaria
              </div>
              <div className="text-xs text-white/85 mt-1">
                ES: Decide licencias, patronato y dirección. · ZAP: <span className="italic">Lade guidxi raca aprobar guiráꞌ dxiiñaꞌ.</span>
              </div>
            </div>

            {primaryDecision && !isExposureMode ? (
              <button
                type="button"
                onClick={() =>
                  handleVoteAction(
                    primaryDecision.id,
                    'vetado_comunidad',
                    quorumMap[primaryDecision.id] ?? primaryDecision.quorumParticipants,
                    primaryDecision.assemblyDate
                  )
                }
                className="px-4 py-2.5 bg-[#E85D3F] hover:bg-[#D1482B] text-white text-xs font-semibold inline-flex items-center gap-2 shrink-0"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Ejercer veto comunitario</span>
              </button>
            ) : (
              <div className="px-3.5 py-2 bg-[#E85D3F] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0">
                <ShieldAlert className="w-4 h-4" />
                <span>Veto vinculante activo</span>
              </div>
            )}
          </div>

          {/* Connector lines */}
          <div className="w-px h-5 bg-[#8E1747]" aria-hidden="true" />
          <div className="w-full max-w-lg h-px bg-[#8E1747]" aria-hidden="true" />

          {/* Level 2: Patronato y Dirección */}
          <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-[#E5DDD2] bg-[#FAF7F2] p-4 text-center">
              <div className="text-[11px] font-semibold text-[#8E1747]">Nivel 2</div>
              <div className="font-serif text-lg font-semibold text-[#1E1B1E]">
                Patronato
              </div>
              <div className="text-xs text-[#524B50] mt-1">
                ES: Resguarda transparencia · ZAP: <span className="italic">Rapa xquendabiaaniꞌ.</span>
              </div>
            </div>
            <div className="border border-[#E5DDD2] bg-[#FAF7F2] p-4 text-center">
              <div className="text-[11px] font-semibold text-[#8E1747]">Nivel 2</div>
              <div className="font-serif text-lg font-semibold text-[#1E1B1E]">
                Dirección Operativa (ONG A.C.)
              </div>
              <div className="text-xs text-[#524B50] mt-1">
                ES: Ejecuta bajo mandato · ZAP: <span className="italic">Runi dxiiñaꞌ jneza.</span>
              </div>
            </div>
          </div>

          {/* Connector */}
          <div className="w-px h-5 bg-[#8E1747]" aria-hidden="true" />

          {/* Level 3: 20 Guardianas as Circles */}
          <div className="w-full max-w-3xl border border-[#E5DDD2] bg-[#FAF7F2] p-5 text-center space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#4A153B]">
                Nivel 3 · Escuela de Gobernanza: 20 Guardianas
              </span>
              <span className="font-mono text-xs text-[#1E1B1E]">
                {activeGuardianasNum} activas / 20 meta
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 py-2">
              {Array.from({ length: 20 }).map((_, idx) => {
                const isActive = idx < activeGuardianasNum;
                return (
                  <div
                    key={idx}
                    title={`Guardiana ${idx + 1}: ${isActive ? 'Activa' : 'Por integrar'}`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-[11px] font-semibold border transition-colors ${
                      isActive
                        ? 'bg-[#4A153B] text-white border-[#4A153B]'
                        : 'bg-white text-[#6B6369] border-[#D8CCBC]'
                    }`}
                  >
                    {idx + 1}
                  </div>
                );
              })}
            </div>

            <div className="text-xs text-[#524B50]">
              ES: Defienden, deciden y rinden cuentas · ZAP: <span className="italic">Ca gunaa ni rapa guendananna.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Timeline of Assembly Minutes + Optional Edit Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`${isExposureMode ? 'lg:col-span-12' : 'lg:col-span-8'} bg-white border border-[#E5DDD2] p-6 space-y-5`}>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#8E1747]" />
            <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
              Línea de tiempo de actas de Asamblea
            </h2>
          </div>

          <div className="relative pl-6 space-y-6">
            <div className="absolute left-1.5 top-2 bottom-2 w-px bg-[#D8CCBC]" aria-hidden="true" />
            {dataset.governanceDecisions.map((dec) => {
              const currentQuorum = quorumMap[dec.id] ?? dec.quorumParticipants;
              return (
                <div key={dec.id} className="relative space-y-2.5">
                  <span
                    className={`absolute -left-[22px] top-1.5 w-2.5 h-2.5 rounded-full ${
                      dec.vetoStatus === 'aprobado_asamblea'
                        ? 'bg-[#15803D]'
                        : dec.vetoStatus === 'vetado_comunidad'
                          ? 'bg-[#991B1B]'
                          : 'bg-[#8E1747]'
                    }`}
                    aria-hidden="true"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-xs text-[#8E1747] font-semibold">
                      {dec.assemblyDate} · {dec.category.toUpperCase()} · Quórum {dec.quorumParticipants}
                    </div>
                    <span className="text-xs font-semibold text-[#4A153B]">
                      {dec.vetoStatus === 'aprobado_asamblea'
                        ? 'Aprobado en Asamblea'
                        : dec.vetoStatus === 'vetado_comunidad'
                          ? 'Vetado por comunidad'
                          : dec.vetoStatus === 'requiere_consulta'
                            ? 'Requiere consulta'
                            : 'En deliberación'}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-semibold text-[#1E1B1E]">
                    {dec.title}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FAF7F2] border border-[#F0E9DF] p-3">
                    <div>
                      <strong className="text-[#4A153B]">ES:</strong> {dec.bilingualSummaryEs}
                    </div>
                    <div className="italic text-[#524B50]">
                      <strong className="not-italic text-[#8E1747]">ZAP:</strong> {dec.bilingualSummaryZapotec}
                    </div>
                  </div>

                  {!isExposureMode && (
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
                      <label className="flex items-center gap-2 text-[#524B50]">
                        <span>Quórum en acta:</span>
                        <input
                          type="number"
                          min={0}
                          max={500}
                          value={currentQuorum}
                          onChange={(e) =>
                            setQuorumMap((prev) => ({
                              ...prev,
                              [dec.id]: Number(e.target.value),
                            }))
                          }
                          className="w-20 border border-[#D8CCBC] px-2 py-1 font-mono"
                        />
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleVoteAction(
                              dec.id,
                              'aprobado_asamblea',
                              currentQuorum,
                              dec.assemblyDate
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#166534] text-white font-medium"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Aprobar con acta</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleVoteAction(
                              dec.id,
                              'vetado_comunidad',
                              currentQuorum,
                              dec.assemblyDate
                            )
                          }
                          className="px-3 py-1.5 bg-[#991B1B] text-white font-medium"
                        >
                          Vetar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {!isExposureMode && (
          <form
            onSubmit={handleSaveGuardianas}
            className="lg:col-span-4 bg-white border border-[#E5DDD2] p-6 space-y-4"
          >
            <h2 className="font-serif text-lg font-semibold text-[#1E1B1E]">
              Actualizar guardianas activas
            </h2>
            <p className="text-xs text-[#524B50]">
              Captura el conteo verificado (dejar vacío si pendiente).
            </p>
            <input
              type="number"
              min={0}
              max={200}
              value={guardianasInput}
              onChange={(e) => setGuardianasInput(e.target.value)}
              placeholder="Pendiente de captura"
              className="w-full border border-[#D8CCBC] px-3 py-2 text-xs font-mono"
            />
            <button
              type="submit"
              className="w-full py-2 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747]"
            >
              Guardar conteo
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
