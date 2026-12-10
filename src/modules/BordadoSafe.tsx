import React, { useState } from 'react';
import { QrCode, ShieldCheck, Plus, Layers } from 'lucide-react';
import { useProjectStore } from '../hooks/useProjectStore';
import { pdhApi } from '../services/api';
import { computeOperationalMetrics, formatMxn } from '../utils/calculations';
import { DataStatusLine, GoalProgressBar, KpiCard } from '../components/ui/DataBadge';
import type { BordadoDesign } from '../types/pdh';

export const BordadoSafe: React.FC = () => {
  const { dataset, role, applyDataset, notifyError } = useProjectStore();
  const ops = computeOperationalMetrics(dataset);
  const isExposureMode = role === 'Consulta ejecutiva';

  const [title, setTitle] = useState('');
  const [community, setCommunity] = useState('Juchitán de Zaragoza');
  const [technique, setTechnique] = useState('Bordado a mano sobre terciopelo');
  const [hasCompleteEvidence, setHasCompleteEvidence] = useState(true);
  const [qrNfcGenerated, setQrNfcGenerated] = useState(true);
  const [communityValidated, setCommunityValidated] = useState(false);
  const [isTestRecord, setIsTestRecord] = useState(true);
  const [batchSimCount, setBatchSimCount] = useState(10);
  const [submitting, setSubmitting] = useState(false);
  const [selectedDesign, setSelectedDesign] = useState<BordadoDesign | null>(
    dataset.designs[0] || null
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      notifyError('Ingresa el nombre o motivo del diseño textil.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await pdhApi.createDesign(role, {
        title,
        community,
        technique,
        hasCompleteEvidence,
        qrNfcGenerated,
        communityValidated,
        isTestRecord,
        batchCount: 1,
      });
      applyDataset(res.dataset, 'Registro guardado en BORDADO-SAFE.');
      setTitle('');
      setSelectedDesign(res.dataset.designs[0] || null);
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al registrar diseño.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateBatch = async () => {
    setSubmitting(true);
    try {
      const res = await pdhApi.createDesign(role, {
        title: `Lote simulado de volumen (${community})`,
        community,
        technique: 'Simulación de carga probatoria',
        hasCompleteEvidence: true,
        qrNfcGenerated: true,
        communityValidated: false,
        isTestRecord: true,
        batchCount: batchSimCount,
      });
      applyDataset(
        res.dataset,
        `Simulados +${batchSimCount} registros de prueba en BORDADO-SAFE.`
      );
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error en simulación de volumen.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E5DDD2] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#8E1747]">
            Línea operativa 01 · BORDADO-SAFE — Registrar
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B1E] mt-1">
            Prueba fechada y QR/NFC antes del plagio
          </h1>
          <p className="text-xs text-[#524B50] mt-1">
            Protege autoría colectiva con sello temporal y validación comunitaria.
          </p>
        </div>
        <div className="font-mono tabular-nums text-right shrink-0">
          <div className="text-3xl font-semibold text-[#4A153B]">
            {ops.designs.realCount} <span className="text-base text-[#6B6369]">/ 500</span>
          </div>
          <div className="text-[11px] text-[#B83B20]">
            +{ops.designs.testCount} piloto simulados
          </div>
        </div>
      </div>

      {/* Progress Bars toward 500 Target */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GoalProgressBar
          label="Avance hacia meta 2028 · Diseños registrados"
          current={ops.designs.realCount}
          target={500}
          unit="diseños"
          status={ops.designs.realCount > 0 ? 'real_verificado' : 'pendiente_captura'}
          simulatedExtra={ops.designs.testCount}
          note="Barra oscura: reales verificados · Coral: registros piloto"
        />
        <GoalProgressBar
          label="Validación comunitaria de registros activos"
          current={ops.designs.validatedCount}
          target={500}
          unit="validados"
          status={ops.designs.validatedCount > 0 ? 'simulado' : 'pendiente_captura'}
          note="Requiere acta de comunidad o guardiana"
        />
      </div>

      {/* 8 Requested Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Registrados (Real / Piloto)"
          value={`${ops.designs.realCount} / ${ops.designs.testCount}`}
          status={ops.designs.realCount > 0 ? 'real_verificado' : 'simulado'}
          source="BORDADO-SAFE"
        />
        <KpiCard
          label="Pendientes para meta 2028"
          value={String(ops.designs.pendingToTarget)}
          status="meta"
          source="Meta: 500 diseños"
        />
        <KpiCard
          label="Evidencia completa"
          value={`${ops.designs.completeEvidenceCount} / ${ops.designs.totalRecordsInSystem}`}
          status="simulado"
          source="Foto + ficha comunitaria"
        />
        <KpiCard
          label="Con sello de tiempo"
          value={`${ops.designs.timestampSealCount} / ${ops.designs.totalRecordsInSystem}`}
          status="simulado"
          source="Hash ISO-8601"
        />
        <KpiCard
          label="Códigos QR/NFC generados"
          value={String(ops.designs.qrNfcCount)}
          status="simulado"
          source="Etiquetado trazable"
        />
        <KpiCard
          label="Tiempo promedio registro"
          value={
            ops.designs.avgRegMinutes !== null
              ? `${ops.designs.avgRegMinutes.toFixed(1)} min`
              : 'Pendiente'
          }
          status="simulado"
          source="Muestra piloto"
        />
        <KpiCard
          label="Costo promedio registro"
          value={
            ops.designs.avgCostMxn !== null
              ? formatMxn(ops.designs.avgCostMxn)
              : 'Pendiente'
          }
          status="simulado"
          source="Estimación piloto"
        />
        <KpiCard
          label="Validados por comunidad"
          value={String(ops.designs.validatedCount)}
          status={ops.designs.validatedCount > 0 ? 'simulado' : 'pendiente_captura'}
          source="Asamblea / Guardianas"
        />
      </div>

      {/* Form (Hidden in Consulta ejecutiva) + Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {!isExposureMode && (
          <form
            onSubmit={handleCreate}
            className="lg:col-span-5 bg-white border border-[#E5DDD2] p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B1E]">
              <Plus className="w-4 h-4 text-[#8E1747]" />
              <span>Crear registro de diseño o prueba</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Nombre / motivo iconográfico
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Huipil floral de cadenilla Istmo"
                  className="w-full border border-[#D8CCBC] px-3 py-2 text-xs focus:outline-none focus:border-[#8E1747]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Comunidad de origen (sin PII individual)
                </label>
                <select
                  value={community}
                  onChange={(e) => setCommunity(e.target.value)}
                  className="w-full border border-[#D8CCBC] px-3 py-2 text-xs bg-white focus:outline-none focus:border-[#8E1747]"
                >
                  <option>Juchitán de Zaragoza</option>
                  <option>San Blas Atempa</option>
                  <option>Santa Rosa de Lima (San Blas Atempa)</option>
                  <option>Santo Domingo Tehuantepec</option>
                  <option>San Antonino Castillo Velasco</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#524B50] mb-1">
                  Técnica artesanal
                </label>
                <input
                  type="text"
                  value={technique}
                  onChange={(e) => setTechnique(e.target.value)}
                  className="w-full border border-[#D8CCBC] px-3 py-2 text-xs focus:outline-none focus:border-[#8E1747]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={hasCompleteEvidence}
                    onChange={(e) => setHasCompleteEvidence(e.target.checked)}
                  />
                  <span>Evidencia fotográfica</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={qrNfcGenerated}
                    onChange={(e) => setQrNfcGenerated(e.target.checked)}
                  />
                  <span>Generar QR/NFC</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={communityValidated}
                    onChange={(e) => setCommunityValidated(e.target.checked)}
                  />
                  <span>Validado por comunidad</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isTestRecord}
                    onChange={(e) => setIsTestRecord(e.target.checked)}
                  />
                  <span>Marcar como prueba</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747] disabled:opacity-50"
            >
              {submitting ? 'Guardando...' : 'Registrar diseño con sello temporal'}
            </button>

            <div className="pt-4 border-t border-[#F0E9DF] space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E1B1E]">
                <Layers className="w-3.5 h-3.5 text-[#E85D3F]" />
                <span>Simular incremento de volumen</span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={batchSimCount}
                  onChange={(e) => setBatchSimCount(Number(e.target.value))}
                  className="border border-[#D8CCBC] px-2.5 py-1.5 text-xs bg-white"
                >
                  <option value={5}>+5 registros simulados</option>
                  <option value={10}>+10 registros simulados</option>
                  <option value={25}>+25 registros simulados</option>
                  <option value={50}>+50 registros simulados</option>
                </select>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSimulateBatch}
                  className="flex-1 py-1.5 px-3 text-xs font-medium border border-[#E85D3F] text-[#B83B20] hover:bg-[#FEF2F2] whitespace-nowrap"
                >
                  Ejecutar lote simulado
                </button>
              </div>
            </div>
          </form>
        )}

        <div className={`${isExposureMode ? 'lg:col-span-12' : 'lg:col-span-7'} space-y-6`}>
          <div className="bg-white border border-[#E5DDD2] p-6">
            <h2 className="font-serif text-xl font-semibold text-[#1E1B1E] mb-4">
              Padrón probatorio de diseños
            </h2>
            <div className="overflow-x-auto max-h-[340px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-white border-b border-[#E5DDD2] text-[#6B6369]">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Código</th>
                    <th className="py-2 pr-3 font-semibold">Diseño y comunidad</th>
                    <th className="py-2 pr-3 font-semibold">QR/NFC</th>
                    <th className="py-2 pr-3 font-semibold">Validación</th>
                    <th className="py-2 font-semibold">Estatus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E9DF]">
                  {dataset.designs.map((d) => (
                    <tr
                      key={d.id}
                      onClick={() => setSelectedDesign(d)}
                      className={`cursor-pointer hover:bg-[#FAF7F2] ${
                        selectedDesign?.id === d.id ? 'bg-[#FAF7F2]' : ''
                      }`}
                    >
                      <td className="py-2.5 pr-3 font-mono font-medium text-[#4A153B] whitespace-nowrap">
                        {d.code}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-[#1E1B1E]">{d.title}</div>
                        <div className="text-[11px] text-[#6B6369]">{d.community}</div>
                      </td>
                      <td className="py-2.5 pr-3 font-mono">
                        {d.qrNfcGenerated ? 'Activo' : 'Pendiente'}
                      </td>
                      <td className="py-2.5 pr-3">
                        {d.communityValidated ? 'Validado' : 'Por validar'}
                      </td>
                      <td className="py-2.5">
                        <DataStatusLine status={d.recordStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {selectedDesign && (
            <div className="bg-white border border-[#E5DDD2] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-[#4A153B]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Certificado probatorio · {selectedDesign.code}</span>
                </div>
                <div className="text-sm font-semibold text-[#1E1B1E]">
                  {selectedDesign.title}
                </div>
                <div className="text-[#524B50]">
                  {selectedDesign.community} · Sello:{' '}
                  <span className="font-mono">{selectedDesign.timestampIso}</span>
                </div>
              </div>
              <div className="border border-[#E5DDD2] bg-[#FAF7F2] p-3 flex flex-col items-center shrink-0">
                <QrCode className="w-12 h-12 text-[#1E1B1E]" />
                <span className="font-mono text-[10px] mt-1 text-[#4A153B]">
                  {selectedDesign.qrNfcGenerated ? 'QR/NFC VÁLIDO' : 'PENDIENTE'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
