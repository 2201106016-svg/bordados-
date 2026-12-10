import React from 'react';
import {
  CameraOff,
  EyeOff,
  FileWarning,
  Globe,
  Scale,
  ShieldAlert,
  TrendingDown,
  Unlink,
} from 'lucide-react';
import { PROBLEM_BENCHMARKS } from '../data/pdfTruth';
import { formatMxn } from '../utils/calculations';
import { KpiCard } from '../components/ui/DataBadge';
import { EditorialImage } from '../components/ui/EditorialImage';

const ACTOR_CARDS = [
  {
    acronym: 'INPI + IMPI',
    line: 'Defensa de culturas y registro de marcas · Nacional.',
    highlight: false,
  },
  {
    acronym: 'INDAUTOR',
    line: 'Derecho de autor y pronunciamientos · Nacional.',
    highlight: false,
  },
  {
    acronym: 'SECULTA',
    line: 'Mesa con SHEIN y reparación del daño · Oaxaca.',
    highlight: false,
  },
  {
    acronym: 'FONART / IFPA',
    line: 'Fomento, padrón (9,209) y ferias · Nacional.',
    highlight: false,
  },
  {
    acronym: 'LEY 2022',
    line: 'Propiedad colectiva y consentimiento (DOF 17 ene 2022).',
    highlight: false,
  },
  {
    acronym: 'ESTA ONG',
    line: 'Registro + IA + defensa + veto · 800 directos · Istmo y MX/US/EU.',
    highlight: true,
  },
  {
    acronym: 'MARCAS',
    line: 'Venta global en línea · Origen del riesgo.',
    highlight: false,
  },
];

const ROUTE_NODES = [
  { step: 1, place: 'Oaxaca', sub: 'Diseño colectivo', x: 16, y: 46, labelY: 57, anchor: 'middle' as const },
  { step: 2, place: 'Ciudad de México', sub: 'Foto en red', x: 36, y: 34, labelY: 23, anchor: 'middle' as const },
  { step: 3, place: 'San Pedro Sula', sub: 'Ruta de maquila', x: 58, y: 49, labelY: 59, anchor: 'middle' as const },
  { step: 4, place: 'Houston', sub: 'Distribución EE. UU.', x: 79, y: 24, labelY: 14, anchor: 'middle' as const },
  { step: 5, place: 'Venta en línea', sub: 'MX · EE. UU. · UE', x: 103, y: 38, labelY: 50, anchor: 'middle' as const },
];

export const ProblemIntelligence: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Hero with MUCH LARGER Artisan Photo */}
      <section className="bg-white border border-[#E5DDD2] grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#8E1747]">
              01–02 · Identificación del problema y causas estructurales
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E1B1E] leading-tight">
              Una copia vale $342. La original, $4,000 y un mes de trabajo.
            </h1>
            <p className="text-sm text-[#524B50]">
              Diseños zapotecos se copian y venden globalmente sin consentimiento, prueba ni defensa oportuna.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <KpiCard
              label="Casos documentados"
              value={String(PROBLEM_BENCHMARKS.documentedCasesMx2014_2022)}
              status="real_verificado"
              source="SEGOB / SIL 2014–2022"
              unit="Casos MX"
            />
            <KpiCard
              label="Copia impresa SHEIN"
              value={formatMxn(PROBLEM_BENCHMARKS.sheinCopyPriceMxn)}
              status="real_verificado"
              source="Excélsior 2025"
              unit="Precio copia"
            />
            <KpiCard
              label="Pieza / Traje original"
              value={`${formatMxn(PROBLEM_BENCHMARKS.originalPiecePriceMxn)} / ${formatMxn(PROBLEM_BENCHMARKS.fullSuitPriceMxn)}`}
              status="real_verificado"
              source="15–30 días / ≈3 meses"
            />
          </div>
        </div>

        <div className="lg:col-span-6">
          <EditorialImage
            src="/src/assets/images/artisan_workshop_oaxaca_1796331952140.jpg"
            alt="Artesana zapoteca bordando en bastidor de madera junto a cuaderno de registro"
            caption="Hogar-taller en Oaxaca: cada pieza bordada a mano es única."
            className="h-full min-h-[380px] lg:min-h-[450px] border-0 lg:border-l border-[#E5DDD2]"
          />
        </div>
      </section>

      {/* Problem Tree as Icon Diagram */}
      <section className="bg-white border border-[#E5DDD2] p-6 space-y-6">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
            Árbol del problema
          </h2>
          <p className="text-xs text-[#6B6369]">
            Efectos comunitarios arriba, problema central al centro y causas raíz debajo.
          </p>
        </div>

        {/* Effects */}
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D97706] mb-2">
            Efectos ↑
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { icon: TrendingDown, text: 'Cae el ingreso del taller frente a la copia de $342.' },
              { icon: Unlink, text: 'La autoría colectiva se borra: “ya no es de nadie”.' },
              { icon: FileWarning, text: 'El sentido cultural se pierde en la impresión.' },
            ].map((ef) => {
              const Icon = ef.icon;
              return (
                <div
                  key={ef.text}
                  className="border border-[#E5DDD2] bg-[#FAF7F2] p-4 flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-white border border-[#E5DDD2] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#D97706]" />
                  </div>
                  <span className="text-xs font-medium text-[#1E1B1E]">{ef.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Central Problem */}
        <div className="bg-[#4A153B] text-white p-5 flex items-center gap-4">
          <div className="w-11 h-11 bg-white/10 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6 text-[#E85D3F]" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-widest text-[#E85D3F] font-semibold">
              Problema Central
            </div>
            <div className="font-serif text-lg sm:text-xl font-semibold">
              Plagio digital y venta global de diseños zapotecos sin consentimiento ni retribución.
            </div>
          </div>
        </div>

        {/* Causes */}
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8E1747] mb-2">
            Causas ↓
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { icon: CameraOff, title: 'Sin registro', text: 'No existe prueba fechada de autoría colectiva.' },
              { icon: EyeOff, title: 'Sin vigilancia', text: 'Nadie detecta la copia cuando aparece en línea.' },
              { icon: Scale, title: 'Sin defensa activada', text: 'La Ley 2022 existe, pero litigar solo es lento y caro.' },
            ].map((ca) => {
              const Icon = ca.icon;
              return (
                <div
                  key={ca.title}
                  className="border border-[#E5DDD2] bg-[#FAF7F2] p-4 flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-white border border-[#E5DDD2] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#8E1747]" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#4A153B]">{ca.title}</div>
                    <div className="text-xs text-[#524B50]">{ca.text}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5-Step Transboundary Route Map */}
      <section className="bg-white border border-[#E5DDD2] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
              Ruta transnacional del plagio en 5 pasos
            </h2>
            <p className="text-xs text-[#6B6369]">
              Oaxaca → Ciudad de México → San Pedro Sula → Houston → venta en línea
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#8E1747] font-medium">
            <Globe className="w-4 h-4" />
            <span>La ley nacional sola no alcanza fuera de frontera</span>
          </span>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E5DDD2] p-4">
          <svg viewBox="0 0 120 66" className="w-full h-64 sm:h-72">
            <defs>
              <marker
                id="route-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#8E1747" />
              </marker>
            </defs>

            {/* Schematic regional landmass silhouettes */}
            <polygon
              points="6,24 22,18 39,28 50,43 66,54 58,60 41,51 24,49 9,42"
              fill="#F3E5D4"
              stroke="#D8CCBC"
              strokeWidth="0.5"
            />
            <polygon
              points="52,12 96,10 98,30 72,32 54,24"
              fill="#EFE6DA"
              stroke="#D8CCBC"
              strokeWidth="0.5"
            />
            <rect
              x="93"
              y="26"
              width="22"
              height="24"
              rx="2"
              fill="#4A153B"
              fillOpacity="0.08"
              stroke="#8E1747"
              strokeDasharray="1.5 1.5"
              strokeWidth="0.4"
            />

            {/* Route arrows */}
            {ROUTE_NODES.slice(0, -1).map((node, i) => {
              const next = ROUTE_NODES[i + 1];
              const dx = next.x - node.x;
              const dy = next.y - node.y;
              const len = Math.hypot(dx, dy);
              const pad = 3.2;
              const x1 = node.x + (dx / len) * pad;
              const y1 = node.y + (dy / len) * pad;
              const x2 = next.x - (dx / len) * pad;
              const y2 = next.y - (dy / len) * pad;
              return (
                <line
                  key={node.step}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#8E1747"
                  strokeWidth="0.85"
                  markerEnd="url(#route-arrow)"
                />
              );
            })}

            {/* Nodes and readable labels */}
            {ROUTE_NODES.map((n) => (
              <g key={n.step}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="3.2"
                  fill={n.step === 1 ? '#4A153B' : n.step === 5 ? '#E85D3F' : '#8E1747'}
                />
                <text
                  x={n.x}
                  y={n.y + 1.1}
                  textAnchor="middle"
                  fontSize="2.8"
                  fontWeight="700"
                  fill="#FFFFFF"
                >
                  {n.step}
                </text>
                <text
                  x={n.x}
                  y={n.labelY}
                  textAnchor={n.anchor}
                  fontSize="3.2"
                  fontWeight="700"
                  fill="#1E1B1E"
                >
                  {n.place}
                </text>
                <text
                  x={n.x}
                  y={n.labelY + 3.8}
                  textAnchor={n.anchor}
                  fontSize="2.5"
                  fill="#6B6369"
                >
                  {n.sub}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      {/* Duplications, Missing, Barriers (Short cards) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#2C0922] text-white p-5">
          <div className="text-xs font-semibold text-[#E85D3F] uppercase tracking-wider">
            Se duplica
          </div>
          <p className="text-xs text-white/90 mt-2">
            Ferias, créditos, padrones parciales y pronunciamientos aislados.
          </p>
        </div>
        <div className="bg-[#8E1747] text-white p-5">
          <div className="text-xs font-semibold text-[#FAF7F2] uppercase tracking-wider">
            Falta
          </div>
          <p className="text-xs text-white/95 mt-2">
            Registro fechado masivo, vigilancia IA continua, defensa transnacional y trazabilidad.
          </p>
        </div>
        <div className="bg-[#D1482B] text-white p-5">
          <div className="text-xs font-semibold text-[#FAF7F2] uppercase tracking-wider">
            Frena
          </div>
          <p className="text-xs text-white/95 mt-2">
            Costo legal, lengua, brecha digital, prueba colectiva y poder de plataformas.
          </p>
        </div>
      </section>

      {/* Actors as Cards with Large Acronym & Single Line */}
      <section className="space-y-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#1E1B1E]">
            Actores del ecosistema
          </h2>
          <p className="text-xs text-[#6B6369]">
            Ningún actor por separado cubre registro + IA + defensa + veto comunitario.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACTOR_CARDS.map((card) => (
            <div
              key={card.acronym}
              className={`p-5 border flex flex-col justify-between gap-2 ${
                card.highlight
                  ? 'bg-[#4A153B] text-white border-[#4A153B]'
                  : 'bg-white text-[#1E1B1E] border-[#E5DDD2]'
              }`}
            >
              <div
                className={`font-serif text-2xl font-semibold tracking-tight ${
                  card.highlight ? 'text-[#E85D3F]' : 'text-[#4A153B]'
                }`}
              >
                {card.acronym}
              </div>
              <p
                className={`text-xs truncate ${
                  card.highlight ? 'text-white/90' : 'text-[#524B50]'
                }`}
                title={card.line}
              >
                {card.line}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Oxford Sources */}
      <section className="bg-white border border-[#E5DDD2] p-6">
        <h2 className="font-serif text-lg font-semibold text-[#1E1B1E] mb-3">
          Fuentes documentales (Formato Oxford)
        </h2>
        <ol className="space-y-1 text-xs text-[#524B50]">
          {PROBLEM_BENCHMARKS.oxfordSources.map((src) => (
            <li key={src}>{src}</li>
          ))}
        </ol>
      </section>
    </div>
  );
};
