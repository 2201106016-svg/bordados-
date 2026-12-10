import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  DollarSign,
  Eye,
  FileText,
  FlaskConical,
  GitBranch,
  Landmark,
  Layers,
  MapPin,
  Menu,
  Presentation,
  Scale,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useProjectStore } from '../../hooks/useProjectStore';
import type { ModuleId, ProjectPeriod, UserRole } from '../../types/pdh';
import { GuidedPresentation } from '../presentation/GuidedPresentation';

export interface NavItem {
  id: ModuleId;
  index: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', index: '01', label: 'Executive Overview', icon: BarChart3 },
  { id: 'theory-of-change', index: '02', label: 'Teoría del Cambio', icon: GitBranch },
  { id: 'problem-intelligence', index: '03', label: 'Problem Intelligence', icon: BookOpen },
  { id: 'beneficiaries', index: '04', label: 'Beneficiarios y Territorio', icon: MapPin },
  { id: 'bordado-safe', index: '05', label: 'BORDADO-SAFE', icon: ShieldCheck },
  { id: 'ia-watch', index: '06', label: 'IA-WATCH', icon: Eye },
  { id: 'legal-defense', index: '07', label: 'Defensa Legal', icon: Scale },
  { id: 'governance', index: '08', label: 'Gobernanza Comunitaria', icon: Landmark },
  { id: 'finance', index: '09', label: 'Finanzas y Presupuesto', icon: DollarSign },
  { id: 'monitoring', index: '10', label: 'Monitoring & Evaluation', icon: Activity },
  { id: 'risks', index: '11', label: 'Risk Intelligence', icon: AlertTriangle },
  { id: 'stress-testing', index: '12', label: 'Stress Testing Lab', icon: FlaskConical },
  { id: 'reports', index: '13', label: 'Reports & Analytics', icon: FileText },
  { id: 'admin', index: '14', label: 'System Administration', icon: Settings },
];

const PERIODS: Array<{ value: ProjectPeriod; label: string }> = [
  { value: '2026', label: '2026' },
  { value: '2027', label: '2027' },
  { value: '2028', label: '2028' },
  { value: 'acumulado', label: 'Acumulado' },
];

const ROLES: UserRole[] = [
  'Administrador',
  'Coordinador',
  'Analista',
  'Operador',
  'Consulta ejecutiva',
];

export const DashboardShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    activeModule,
    setActiveModule,
    period,
    setPeriod,
    role,
    setRole,
    error,
    toastMessage,
    clearToast,
  } = useProjectStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [presentationOpen, setPresentationOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0];
  const isExecutiveExhibition = role === 'Consulta ejecutiva';

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#FAF7F2] text-[#1E1B1E]">
      <GuidedPresentation
        open={presentationOpen}
        onClose={() => setPresentationOpen(false)}
      />

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[268px] shrink-0 bg-[#2C0922] text-[#FAF7F2] flex flex-col border-r border-[#4A153B] transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] tracking-widest uppercase text-[#E85D3F] font-semibold">
              ODS 12 · 2026–2028
            </div>
            <div className="font-serif text-lg font-semibold tracking-tight text-white leading-tight mt-0.5">
              PDH Project Intelligence
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 text-white/80 hover:text-white"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5" aria-label="Módulos del sistema">
          {NAV_ITEMS.map((item, i) => {
            const Icon = item.icon;
            const isActive = item.id === activeModule;
            return (<React.Fragment key={item.id}>{i === 0 && (<div className="px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] leading-relaxed text-[#E8B04B]">Identificar el problema y Teoría del Cambio</div>)}{i === 12 && (<div className="px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] leading-relaxed text-[#E8B04B]">Gobernanza y Desarrollo Institucional</div>)}
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectModule(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-left text-[13px] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E85D3F] ${
                  isActive
                    ? 'bg-[#8E1747] text-white font-semibold'
                    : 'text-white/75 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="font-mono tabular-nums text-[11px] text-white/50 w-5 shrink-0">
                  {item.index}.
                </span>
                <Icon className="w-4 h-4 shrink-0 opacity-85" />
                <span className="truncate">{item.label}</span>
              </button></React.Fragment>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-[11px] text-white/65 leading-relaxed">
          <div className="font-medium text-white/90">
            Centro de Innovación Jurídica y Tecnológica A.C.
          </div>
          <div>Istmo de Tehuantepec · Oaxaca</div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E5DDD2] px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 border border-[#E5DDD2] text-[#1E1B1E] hover:bg-[#FAF7F2]"
              aria-label="Abrir navegación"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#6B6369] min-w-0">
              <Layers className="w-3.5 h-3.5 text-[#8E1747] shrink-0" />
              <span className="hidden xl:inline whitespace-nowrap">
                El bordado se copia. El ingreso no regresa.
              </span>
              <span className="hidden xl:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-[#1E1B1E] truncate">
                {currentNav.index}. {currentNav.label}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="flex items-center bg-[#FAF7F2] border border-[#E5DDD2] p-0.5"
              role="group"
              aria-label="Selector de periodo"
            >
              {PERIODS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPeriod(p.value)}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    period === p.value
                      ? 'bg-[#4A153B] text-white'
                      : 'text-[#524B50] hover:text-[#1E1B1E]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-1.5 text-xs text-[#524B50]">
              <span className="hidden md:inline">Rol:</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="bg-white border border-[#E5DDD2] px-2.5 py-1.5 text-xs font-medium text-[#1E1B1E] focus:outline-none focus:border-[#8E1747]"
                aria-label="Seleccionar rol de acceso"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setPresentationOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747] transition-colors whitespace-nowrap shrink-0"
            >
              <Presentation className="w-3.5 h-3.5" />
              <span>Presentación</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModule('reports')}
              className="px-3 py-1.5 text-xs font-medium border border-[#8E1747] text-[#8E1747] hover:bg-[#FAF7F2] transition-colors whitespace-nowrap shrink-0"
            >
              Exportar reporte
            </button>
          </div>
        </header>

        {isExecutiveExhibition && (
          <div className="mx-4 sm:mx-8 mt-4 px-4 py-2.5 bg-[#4A153B] text-white text-xs flex flex-wrap items-center justify-between gap-2">
            <span>
              Modo exposición activo (<strong>Consulta ejecutiva</strong>): formularios ocultos para lectura y presentación.
            </span>
            <button
              type="button"
              onClick={() => setPresentationOpen(true)}
              className="underline font-medium text-[#FAF7F2]"
            >
              Abrir ruta guiada (5 pantallas)
            </button>
          </div>
        )}

        {error && (
          <div className="mx-4 sm:mx-8 mt-4 px-4 py-3 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs">
            {error}
          </div>
        )}
        {toastMessage && (
          <div className="mx-4 sm:mx-8 mt-4 px-4 py-3 bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] text-xs flex items-center justify-between gap-4">
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={clearToast}
              className="text-[#166534] underline shrink-0"
            >
              Cerrar
            </button>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
