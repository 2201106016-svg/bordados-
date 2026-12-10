import React, { useState } from 'react';
import {
  MapPin,
  Scale,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { BENEFICIARIES_DATA, PROBLEM_BENCHMARKS } from '../data/pdfTruth';
import { useProjectStore } from '../hooks/useProjectStore';
import { DataStatusLine, KpiCard } from '../components/ui/DataBadge';

const MAP_POSITIONS: Record<
  string,
  { x: number; y: number; lx: number; ly: number; anchor: 'start' | 'end' }
> = {
  'san-antonino': { x: 26, y: 40, lx: 26, ly: 35, anchor: 'start' },
  'santa-rosa': { x: 60, y: 55, lx: 57, ly: 53, anchor: 'end' },
  'san-blas': { x: 67, y: 63, lx: 64, ly: 68, anchor: 'end' },
  juchitan: { x: 82, y: 47, lx: 85, ly: 45, anchor: 'start' },
  tehuantepec: { x: 88, y: 58, lx: 91, ly: 63, anchor: 'start' },
};

const FIVE_ARTISAN_TARGETS = [
  { icon: Users, number: '800', label: 'Bordadoras directas' },
  { icon: ShieldCheck, number: '500', label: 'Diseños protegidos' },
  { icon: Scale, number: '20', label: 'Guardianas activas' },
  { icon: TrendingUp, number: '+25%', label: 'Ingreso por taller' },
  { icon: TrendingDown, number: '−30%', label: 'Plagio digital' },
];

export const BeneficiariesTerritory: React.FC = () => {
  const { localityFilter, setLocalityFilter } = useProjectStore();
  const [selectedLocId, setSelectedLocId] = useState<string>(
    BENEFICIARIES_DATA.localities[0].id
  );
  const [regionFilter, setRegionFilter] = useState<'todas' | 'istmo' | 'valles'>('todas');

  const filteredLocalities = BENEFICIARIES_DATA.localities.filter((loc) => {
    if (regionFilter === 'istmo') return loc.region.includes('Istmo');
    if (regionFilter === 'valles') return loc.region.includes('Valles');
    return true;
  });

  const activeLocality =
    BENEFICIARIES_DATA.localities.find((l) => l.id === selectedLocId) ||
    BENEFICIARIES_DATA.localities[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white border border-[#E5DDD2] p-6">
        <div className="text-xs font-medium text-[#8E1747]">
          03–04 · Población objetivo y análisis territorial
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B1E] mt-1">
          Producción local y colectiva. Apropiación global y digital.
        </h1>
        <p className="text-sm text-[#524B50] mt-1">
          Totales del Anexo 1 sin inventar desagregaciones locales no publicadas.
        </p>
      </div>

      {/* 5 Goals for Women Embroiderers: 5 Icons + Big Numbers */}
      <section aria-label="Cinco metas para mujeres bordadoras">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {FIVE_ARTISAN_TARGETS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white border border-[#E5DDD2] p-5 flex items-center gap-4"
              >
                <div className="w-11 h-11 bg-[#FAF7F2] border border-[#E5DDD2] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#8E1747]" />
                </div>
                <div>
                  <div className="font-mono tabular-nums text-2xl font-semibold text-[#4A153B] leading-none">
                    {item.number}
                  </div>
                  <div className="text-xs text-[#524B50] mt-1.5">{item.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Aggregate KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Beneficiarios directos"
          value={BENEFICIARIES_DATA.direct.toLocaleString('es-MX')}
          status="meta"
          source={BENEFICIARIES_DATA.source}
          detail="Artesanas bordadoras y 20 guardianas."
        />
        <KpiCard
          label="Beneficiarios indirectos"
          value={BENEFICIARIES_DATA.indirect.toLocaleString('es-MX')}
          status="meta"
          source={BENEFICIARIES_DATA.source}
          detail="Familias en hogares-taller."
        />
        <KpiCard
          label="Alcance total del proyecto"
          value={BENEFICIARIES_DATA.totalReach.toLocaleString('es-MX')}
          status="meta"
          source={BENEFICIARIES_DATA.source}
        />
        <KpiCard
          label="Padrón artesanal Oaxaca"
          value={PROBLEM_BENCHMARKS.oaxacaIfpaRegistryCount.toLocaleString('es-MX')}
          status="real_verificado"
          source="IFPA / El Universal Oaxaca"
          detail="La autoridad reconoce que se queda corto."
        />
      </div>

      {/* Map + Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E5DDD2] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
                Mapa territorial (Oaxaca · Istmo de Tehuantepec)
              </h2>
              <p className="text-xs text-[#6B6369]">
                Haz clic en cualquier comunidad para ver su ficha.
              </p>
            </div>
            <div className="flex items-center gap-1 bg-[#FAF7F2] border border-[#E5DDD2] p-0.5">
              {[
                { key: 'todas', label: 'Todas (5)' },
                { key: 'istmo', label: 'Istmo (4)' },
                { key: 'valles', label: 'Ref. Valles (1)' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setRegionFilter(tab.key as typeof regionFilter)}
                  className={`px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                    regionFilter === tab.key
                      ? 'bg-[#4A153B] text-white'
                      : 'text-[#524B50] hover:text-[#1E1B1E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#FAF7F2] border border-[#E5DDD2] p-4">
            <svg viewBox="0 0 132 82" className="w-full h-72 sm:h-80">
              {/* Oaxaca schematic silhouette */}
              <polygon
                points="10,30 26,13 62,9 88,24 114,50 98,71 65,75 35,69 13,54"
                fill="#F5E6D3"
                stroke="#C87D64"
                strokeWidth="0.6"
              />
              {/* Istmo highlight */}
              <polygon
                points="52,41 96,36 112,51 98,70 55,72"
                fill="#8E1747"
                fillOpacity="0.09"
                stroke="#8E1747"
                strokeDasharray="1.5 1.5"
                strokeWidth="0.4"
              />
              <text x="15" y="19" fontSize="3.2" fontWeight="600" fill="#6B6369">
                OAXACA (esquemático)
              </text>
              <text x="68" y="32" fontSize="3.1" fontWeight="700" fill="#4A153B">
                Istmo de Tehuantepec
              </text>

              {filteredLocalities.map((loc) => {
                const isSelected = loc.id === activeLocality.id;
                const pos = MAP_POSITIONS[loc.id] || {
                  x: loc.x,
                  y: loc.y,
                  lx: loc.x + 3,
                  ly: loc.y,
                  anchor: 'start' as const,
                };
                const shortName = loc.name.replace(' (San Blas Atempa)', '');

                return (
                  <g
                    key={loc.id}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedLocId(loc.id);
                      setLocalityFilter(loc.name);
                    }}
                  >
                    <line
                      x1={pos.x}
                      y1={pos.y}
                      x2={pos.lx}
                      y2={pos.ly}
                      stroke="#8E1747"
                      strokeWidth="0.3"
                      opacity="0.55"
                    />
                    {isSelected && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r="3.8"
                        fill="none"
                        stroke="#4A153B"
                        strokeWidth="0.6"
                      />
                    )}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isSelected ? 2.3 : 1.8}
                      fill={isSelected ? '#4A153B' : '#B51B5B'}
                    />
                    <text
                      x={pos.lx}
                      y={pos.ly}
                      textAnchor={pos.anchor}
                      fontSize="3.0"
                      fontWeight={isSelected ? '700' : '600'}
                      fill="#1E1B1E"
                    >
                      {shortName}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-3 pt-3 border-t border-[#E5DDD2] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <strong className="text-[#4A153B]">Dónde se borda:</strong>{' '}
                <span className="text-[#524B50]">Hogares-taller (Santa Rosa de Lima).</span>
              </div>
              <div>
                <strong className="text-[#4A153B]">Dónde se decide:</strong>{' '}
                <span className="text-[#524B50]">Asamblea Comunitaria con veto.</span>
              </div>
              <div>
                <strong className="text-[#991B1B]">Dónde ocurre el daño:</strong>{' '}
                <span className="text-[#524B50]">En marketplaces fuera del mapa.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Locality Inspector */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E5DDD2] p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-[#8E1747] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{activeLocality.region}</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#1E1B1E] mt-1">
                  {activeLocality.name}
                </h3>
              </div>
              {localityFilter === activeLocality.name && (
                <button
                  type="button"
                  onClick={() => setLocalityFilter('todas')}
                  className="text-xs text-[#8E1747] underline"
                >
                  Limpiar filtro
                </button>
              )}
            </div>

            <p className="text-xs text-[#524B50]">{activeLocality.role}</p>

            <div className="bg-[#FAF7F2] border border-[#E5DDD2] p-3.5 space-y-1">
              <div className="text-xs font-semibold text-[#1E1B1E]">
                Desagregación local
              </div>
              <div className="font-mono text-sm font-semibold text-[#92400E]">
                Pendiente de captura (Año 1)
              </div>
              <DataStatusLine
                status="pendiente_captura"
                source="Anexo 1 reporta únicamente totales agregados"
              />
            </div>

            <div className="space-y-1.5">
              {filteredLocalities.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedLocId(loc.id)}
                  className={`w-full text-left px-3 py-2 border text-xs flex items-center justify-between ${
                    loc.id === activeLocality.id
                      ? 'border-[#4A153B] bg-[#FAF7F2] font-semibold'
                      : 'border-[#E5DDD2] bg-white hover:bg-[#FAF7F2]'
                  }`}
                >
                  <span>{loc.name}</span>
                  <span className="text-[11px] text-[#92400E]">Pendiente</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
