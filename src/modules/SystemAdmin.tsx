import React, { useState } from 'react';
import { Database, Lock, RefreshCw, Save, Shield } from 'lucide-react';
import { useProjectStore } from '../hooks/useProjectStore';
import { pdhApi } from '../services/api';
import { exportJson } from '../utils/exportUtils';
import type { UserRole } from '../types/pdh';

const ROLE_MATRIX: Array<{
  role: UserRole;
  read: string;
  write: string;
  governance: string;
}> = [
  {
    role: 'Administrador',
    read: 'Acceso total + bitácora y respaldos',
    write: 'Edición total, finanzas y restauración de versiones',
    governance: 'Administra parámetros sin anular veto comunitario',
  },
  {
    role: 'Coordinador',
    read: 'Acceso total operativo y financiero',
    write: 'Captura operativa, finanzas, M&E, riesgos y asambleas',
    governance: 'Registra actas y resoluciones de Asamblea',
  },
  {
    role: 'Analista',
    read: 'M&E, IA-WATCH, Riesgos, Stress Lab',
    write: 'Verificación humana IA-WATCH, capturas M&E, riesgos',
    governance: 'Solo lectura de actas comunitarias',
  },
  {
    role: 'Operador',
    read: 'BORDADO-SAFE, Territorio, Stress Lab',
    write: 'Alta de registros BORDADO-SAFE y coincidencias de prueba',
    governance: 'Sin modificación financiera ni de snapshots',
  },
  {
    role: 'Consulta ejecutiva',
    read: 'Vista ejecutiva completa y reportes',
    write: 'Solo lectura (mutaciones bloqueadas en servidor)',
    governance: 'Consulta pública agregada sin PII artesanal',
  },
];

export const SystemAdmin: React.FC = () => {
  const { dataset, role, setRole, applyDataset, notifyError } = useProjectStore();
  const isExposureMode = role === 'Consulta ejecutiva';
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const [busy, setBusy] = useState(false);

  const handleCreateSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await pdhApi.createSnapshot(
        role,
        snapshotLabel || `Respaldo v${dataset.version}`
      );
      applyDataset(res.dataset, 'Respaldo versionado creado.');
      setSnapshotLabel('');
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al crear respaldo.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async (id: string) => {
    setBusy(true);
    try {
      const res = await pdhApi.restoreSnapshot(role, id);
      applyDataset(res.dataset, `Versión ${id} restaurada.`);
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Error al restaurar versión.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E5DDD2] p-6">
        <div className="text-xs font-medium text-[#8E1747]">
          14 · System Administration (Seguridad, RBAC, Versionado y Respaldos)
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B1E] mt-1">
          Control de acceso por roles, auditoría y protección de datos comunitarios
        </h1>
        <p className="text-sm text-[#524B50] mt-1">
          Versión actual del dataset: <strong className="font-mono">v{dataset.version}</strong> · Última sincronización: <span className="font-mono">{dataset.lastSyncedIso}</span>
        </p>
      </div>

      {/* Privacy Safeguard Banner */}
      <div className="bg-[#FAF7F2] border border-[#D8CCBC] p-5 flex items-start gap-3 text-xs">
        <Lock className="w-5 h-5 text-[#4A153B] shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold text-[#1E1B1E]">
            Salvaguarda de datos personales de artesanas y comunidades
          </div>
          <p className="text-[#524B50] mt-1 leading-relaxed">
            Ningún módulo publica nombres propios, teléfonos, domicilios individuales ni ubicaciones exactas de hogares-taller sin consentimiento expreso. Todos los registros de BORDADO-SAFE e indicadores M&E utilizan códigos colectivos anonimizados por localidad.
          </p>
        </div>
      </div>

      {/* RBAC Matrix */}
      <section className="bg-white border border-[#E5DDD2] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#8E1747]" />
          <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
            Control de acceso basado en roles (RBAC verificado en API)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5DDD2] text-[#6B6369]">
                <th className="py-2 pr-3 font-semibold">Rol</th>
                <th className="py-2 pr-3 font-semibold">Alcance de lectura</th>
                <th className="py-2 pr-3 font-semibold">Permisos de escritura (API)</th>
                <th className="py-2 pr-3 font-semibold">Gobernanza</th>
                <th className="py-2 font-semibold">Activar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DF]">
              {ROLE_MATRIX.map((r) => (
                <tr
                  key={r.role}
                  className={role === r.role ? 'bg-[#FAF7F2] font-medium' : ''}
                >
                  <td className="py-3 pr-3 font-semibold text-[#1E1B1E]">{r.role}</td>
                  <td className="py-3 pr-3 text-[#524B50]">{r.read}</td>
                  <td className="py-3 pr-3 text-[#524B50]">{r.write}</td>
                  <td className="py-3 pr-3 text-[#524B50]">{r.governance}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => setRole(r.role)}
                      className={`px-2.5 py-1 text-xs border ${
                        role === r.role
                          ? 'bg-[#4A153B] text-white border-[#4A153B]'
                          : 'border-[#D8CCBC] text-[#1E1B1E] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {role === r.role ? 'Activo' : 'Simular rol'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Versioning & Backup + Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E5DDD2] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#8E1747]" />
            <h2 className="font-serif text-lg font-semibold text-[#1E1B1E]">
              Versionado de datos y respaldos
            </h2>
          </div>

          {!isExposureMode && (
            <form onSubmit={handleCreateSnapshot} className="flex gap-2">
              <input
                type="text"
                value={snapshotLabel}
                onChange={(e) => setSnapshotLabel(e.target.value)}
                placeholder="Etiqueta de respaldo..."
                className="flex-1 border border-[#D8CCBC] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={busy}
                className="px-3 py-2 bg-[#4A153B] text-white text-xs font-medium hover:bg-[#8E1747] inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Crear</span>
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() =>
              exportJson(`PDH_Backup_v${dataset.version}.json`, dataset)
            }
            className="w-full py-2 border border-[#D8CCBC] text-xs font-medium text-[#1E1B1E] hover:bg-[#FAF7F2]"
          >
            Descargar respaldo completo JSON
          </button>

          <div className="space-y-2 pt-2">
            {dataset.snapshots.map((snap) => (
              <div
                key={snap.id}
                className="border border-[#E5DDD2] p-3 text-xs flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-[#1E1B1E]">{snap.label}</div>
                  <div className="text-[11px] text-[#6B6369]">{snap.summary}</div>
                </div>
                {!isExposureMode && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRestore(snap.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#D8CCBC] hover:border-[#8E1747] text-[11px] shrink-0"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Restaurar</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E5DDD2] p-6 space-y-4">
          <h2 className="font-serif text-lg font-semibold text-[#1E1B1E]">
            Registro de actividad auditable ({dataset.auditLogs.length})
          </h2>
          <div className="overflow-x-auto max-h-[360px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-white border-b border-[#E5DDD2] text-[#6B6369]">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Fecha</th>
                  <th className="py-2 pr-3 font-semibold">Rol</th>
                  <th className="py-2 pr-3 font-semibold">Módulo</th>
                  <th className="py-2 font-semibold">Acción y detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E9DF]">
                {dataset.auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-3 font-mono text-[11px] text-[#6B6369] whitespace-nowrap">
                      {log.timestampIso.slice(0, 19).replace('T', ' ')}
                    </td>
                    <td className="py-2 pr-3 font-medium whitespace-nowrap">
                      {log.actorRole}
                    </td>
                    <td className="py-2 pr-3 text-[#4A153B] whitespace-nowrap">
                      {log.module}
                    </td>
                    <td className="py-2">
                      <div className="font-medium text-[#1E1B1E]">{log.action}</div>
                      <div className="text-[11px] text-[#6B6369]">{log.detail}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
