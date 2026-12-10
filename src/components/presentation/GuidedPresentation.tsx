import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BENEFICIARIES_DATA,
  PROBLEM_BENCHMARKS,
  PROJECT_META,
} from '../../data/pdfTruth';
import { useProjectStore } from '../../hooks/useProjectStore';
import { computeFinancialSummary, formatMxn } from '../../utils/calculations';
import { EditorialImage } from '../ui/EditorialImage';
import { InteractiveDonutChart } from '../ui/InteractiveCharts';

interface GuidedPresentationProps {
  open: boolean;
  onClose: () => void;
}

const SLIDE_TITLES = [
  'Portada',
  'El problema',
  'Teoría del Cambio',
  'Financiamiento',
  'Territorio y comunidades',
];

export const GuidedPresentation: React.FC<GuidedPresentationProps> = ({
  open,
  onClose,
}) => {
  const { dataset } = useProjectStore();
  const [step, setStep] = useState(0);
  const fin = computeFinancialSummary(dataset);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setStep((s) => Math.min(4, s + 1));
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#FAF7F2] text-[#1E1B1E] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Presentación ejecutiva guiada"
    >
      {/* Presentation Top Bar */}
      <div className="bg-white border-b border-[#E5DDD2] px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-serif text-base font-semibold text-[#4A153B] whitespace-nowrap">
            PDH Presentación
          </span>
          <span className="text-[#D8CCBC]" aria-hidden="true">|</span>
          <span className="font-mono text-xs text-[#6B6369] whitespace-nowrap">
            {step + 1} / 5 · {SLIDE_TITLES[step]}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-1.5">
          {SLIDE_TITLES.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                step === idx
                  ? 'bg-[#4A153B] text-white'
                  : 'text-[#524B50] hover:bg-[#F3EDE3]'
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D8CCBC] text-[#1E1B1E] hover:border-[#4A153B] whitespace-nowrap shrink-0"
        >
          <X className="w-3.5 h-3.5" />
          <span>Salir</span>
        </button>
      </div>

      {/* Slide Body */}
      <div className="flex-1 overflow-y-auto px-6 sm:px-12 py-8 flex items-center justify-center">
        <div className="max-w-5xl w-full">
          {step === 0 && (
            <div className="bg-white border border-[#E5DDD2] grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between gap-8">
                <div className="space-y-4">
                  <div className="text-xs font-semibold tracking-widest uppercase text-[#8E1747]">
                    {PROJECT_META.sdg} · {PROJECT_META.period}
                  </div>
                  <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1E1B1E] leading-tight">
                    {PROJECT_META.projectTitle}
                  </h1>
                  <p className="text-base text-[#524B50] leading-relaxed">
                    {PROJECT_META.organization}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#F0E9DF] font-mono tabular-nums">
                  <div>
                    <div className="text-2xl font-semibold text-[#4A153B]">4,000</div>
                    <div className="font-sans text-xs text-[#6B6369]">Alcance total</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold text-[#8E1747]">500</div>
                    <div className="font-sans text-xs text-[#6B6369]">Diseños meta</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold text-[#E85D3F]">$1.04M</div>
                    <div className="font-sans text-xs text-[#6B6369]">Presupuesto MXN</div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5">
                <EditorialImage
                  src="/src/assets/images/zapotec_embroidery_detail_1796331951567.jpg"
                  alt="Bordado floral tradicional zapoteco en seda"
                  className="h-full min-h-[340px] border-0 lg:border-l border-[#E5DDD2]"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="bg-white border border-[#E5DDD2] grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6">
                <EditorialImage
                  src="/src/assets/images/artisan_workshop_oaxaca_1796331952140.jpg"
                  alt="Artesana zapoteca bordando en bastidor tradicional"
                  className="h-full min-h-[360px] border-0 lg:border-r border-[#E5DDD2]"
                />
              </div>
              <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between gap-6">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-[#8E1747]">
                    El problema en una imagen
                  </div>
                  <h2 className="font-serif text-3xl font-semibold text-[#1E1B1E] mt-2 leading-tight">
                    Una copia vale $342. La original, $4,000 y un mes de trabajo.
                  </h2>
                  <p className="text-sm text-[#524B50] mt-3">
                    Diseños colectivos se fotografían, se imprimen y se venden en todo el mundo sin consentimiento ni retribución.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 font-mono tabular-nums pt-4 border-t border-[#F0E9DF]">
                  <div className="bg-[#FAF7F2] border border-[#E5DDD2] p-3">
                    <div className="text-2xl font-semibold text-[#991B1B]">
                      {PROBLEM_BENCHMARKS.documentedCasesMx2014_2022}
                    </div>
                    <div className="font-sans text-[11px] text-[#524B50] mt-1">
                      Casos MX 2014–2022
                    </div>
                  </div>
                  <div className="bg-[#FAF7F2] border border-[#E5DDD2] p-3">
                    <div className="text-2xl font-semibold text-[#E85D3F]">$342</div>
                    <div className="font-sans text-[11px] text-[#524B50] mt-1">
                      Copia impresa SHEIN
                    </div>
                  </div>
                  <div className="bg-[#FAF7F2] border border-[#E5DDD2] p-3">
                    <div className="text-2xl font-semibold text-[#4A153B]">$15,000</div>
                    <div className="font-sans text-[11px] text-[#524B50] mt-1">
                      Traje completo · 3 meses
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="bg-white border border-[#E5DDD2] p-8 sm:p-10 space-y-8">
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-[#8E1747]">
                  Teoría del Cambio · Todo en un dibujo
                </div>
                <h2 className="font-serif text-3xl font-semibold text-[#1E1B1E] mt-1">
                  Si hacemos esto, cambia esto
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { step: 'PROBLEMA', value: 'Copia global', desc: 'Sin consentimiento', bg: 'bg-[#2C0922] text-white' },
                  { step: 'REGISTRA', value: '500 diseños', desc: 'Sello temporal y QR', bg: 'bg-[#4A153B] text-white' },
                  { step: 'DETECTA', value: 'IA-WATCH', desc: 'Revisión humana', bg: 'bg-[#8E1747] text-white' },
                  { step: 'DEFIENDE', value: '3 casos', desc: 'MX · EE. UU. · UE', bg: 'bg-[#B51B5B] text-white' },
                  { step: 'CAMBIA', value: '−30% · +25%', desc: 'Plagio e ingreso', bg: 'bg-[#E85D3F] text-white' },
                  { step: 'IMPACTA', value: 'Patrimonio vivo', desc: 'Autoría en comunidad', bg: 'bg-[#FAF7F2] text-[#1E1B1E] border border-[#4A153B]' },
                ].map((c) => (
                  <div key={c.step} className={`p-4 flex flex-col justify-between min-h-[140px] ${c.bg}`}>
                    <div className="text-[10px] font-mono tracking-widest opacity-80">
                      {c.step}
                    </div>
                    <div className="font-serif text-xl font-semibold leading-tight mt-2">
                      {c.value}
                    </div>
                    <div className="text-xs opacity-90 mt-2">{c.desc}</div>
                  </div>
                ))}
              </div>

              <div className="bg-[#FAF7F2] border border-[#E5DDD2] p-4 flex items-center gap-3 text-sm">
                <ShieldCheck className="w-5 h-5 text-[#4A153B] shrink-0" />
                <span>
                  Base de legitimidad: <strong>Asamblea Comunitaria con veto</strong> · 20 Guardianas · Rendición bilingüe español–zapoteco.
                </span>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-white border border-[#E5DDD2] p-8 sm:p-10 space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-[#8E1747]">
                    El dinero · Libro 2026–2028
                  </div>
                  <h2 className="font-serif text-3xl font-semibold text-[#1E1B1E] mt-1">
                    {formatMxn(fin.total)} presupuesto total
                  </h2>
                </div>
                <div className="text-xs font-mono text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-1.5">
                  Corte nov-2026: Recibido $0 · Ejercido $0 (Aprobado ≠ recibido)
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6">
                  <InteractiveDonutChart
                    centerValue="13.3%"
                    centerLabel="Confirmado"
                    formatValue={(v) => formatMxn(v)}
                    segments={[
                      {
                        label: 'Confirmado (FHI 360)',
                        value: fin.confirmed,
                        color: '#4A153B',
                        sublabel: '13.3% asegurado',
                      },
                      {
                        label: 'Por procurar (Años 1–3)',
                        value: fin.pending,
                        color: '#E85D3F',
                        sublabel: '86.7% brecha por cerrar',
                      },
                    ]}
                  />
                </div>

                <div className="lg:col-span-6 space-y-5">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[#4A153B]">
                        Confirmado: {formatMxn(fin.confirmed)} (13.3%)
                      </span>
                      <span className="text-[#B83B20]">
                        Por procurar: {formatMxn(fin.pending)} (86.7%)
                      </span>
                    </div>
                    <div className="h-8 w-full bg-[#F3EDE3] border border-[#E5DDD2] flex overflow-hidden">
                      <div
                        className="h-full bg-[#4A153B]"
                        style={{ width: `${fin.confirmedPct}%` }}
                      />
                      <div
                        className="h-full bg-[#E85D3F]"
                        style={{ width: `${fin.pendingPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 font-mono tabular-nums">
                    <div className="border border-[#E5DDD2] bg-[#FAF7F2] p-4">
                      <div className="text-2xl font-semibold text-[#4A153B]">53%</div>
                      <div className="font-sans text-xs text-[#524B50]">
                        Equipo y operación ({formatMxn(fin.teamOpsMxn)})
                      </div>
                    </div>
                    <div className="border border-[#E5DDD2] bg-[#FAF7F2] p-4">
                      <div className="text-2xl font-semibold text-[#8E1747]">47%</div>
                      <div className="font-sans text-xs text-[#524B50]">
                        Programas ({formatMxn(fin.programsMxn)})
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="bg-white border border-[#E5DDD2] p-8 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-[#8E1747]">
                    Territorio y comunidades · Oaxaca
                  </div>
                  <h2 className="font-serif text-3xl font-semibold text-[#1E1B1E] mt-1">
                    800 directas · 3,200 indirectos · 4,000 alcance total
                  </h2>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>5 comunidades articuladas en Asamblea</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 bg-[#FAF7F2] border border-[#E5DDD2] p-4">
                  <svg viewBox="0 0 120 82" className="w-full h-64">
                    <polygon
                      points="12,32 28,15 62,10 86,25 106,50 92,70 64,74 36,68 15,54"
                      fill="#F5E6D3"
                      stroke="#C87D64"
                      strokeWidth="0.6"
                    />
                    <polygon
                      points="54,44 92,38 105,53 92,69 56,71"
                      fill="#8E1747"
                      fillOpacity="0.1"
                      stroke="#8E1747"
                      strokeDasharray="1.5 1.5"
                      strokeWidth="0.4"
                    />
                    <text x="16" y="21" fontSize="3.3" fontWeight="600" fill="#6B6369">
                      OAXACA
                    </text>
                    <text x="64" y="34" fontSize="3.2" fontWeight="700" fill="#4A153B">
                      Istmo de Tehuantepec
                    </text>
                    {[
                      { name: 'San Antonino Castillo Velasco *', x: 30, y: 44, anchor: 'start', dx: 3, dy: -2 },
                      { name: 'Santa Rosa de Lima', x: 60, y: 55, anchor: 'end', dx: -3, dy: -2 },
                      { name: 'San Blas Atempa', x: 67, y: 63, anchor: 'end', dx: -3, dy: 4 },
                      { name: 'Juchitán de Zaragoza', x: 82, y: 47, anchor: 'start', dx: 3, dy: -2 },
                      { name: 'Santo Domingo Tehuantepec', x: 88, y: 59, anchor: 'start', dx: 3, dy: 4 },
                    ].map((pt) => (
                      <g key={pt.name}>
                        <circle cx={pt.x} cy={pt.y} r="2" fill="#8E1747" />
                        <text
                          x={pt.x + pt.dx}
                          y={pt.y + pt.dy}
                          textAnchor={pt.anchor as 'start' | 'end'}
                          fontSize="3.1"
                          fontWeight="600"
                          fill="#1E1B1E"
                        >
                          {pt.name}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>

                <div className="lg:col-span-5 space-y-2.5">
                  {BENEFICIARIES_DATA.localities.map((loc) => (
                    <div
                      key={loc.id}
                      className="border border-[#E5DDD2] bg-[#FAF7F2] px-4 py-3 flex items-start gap-2.5"
                    >
                      <MapPin className="w-4 h-4 text-[#8E1747] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-[#1E1B1E]">
                          {loc.name}
                        </div>
                        <div className="text-[11px] text-[#6B6369]">
                          {loc.region}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Presentation Bottom Controls */}
      <div className="bg-white border-t border-[#E5DDD2] px-6 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#D8CCBC] text-[#1E1B1E] disabled:opacity-40 hover:border-[#4A153B]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Anterior</span>
        </button>

        <span className="text-xs text-[#6B6369] hidden sm:inline">
          Usa las flechas del teclado para navegar · ESC para salir
        </span>

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#4A153B] text-white hover:bg-[#8E1747]"
          >
            <span>Siguiente</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#8E1747] text-white hover:bg-[#4A153B]"
          >
            <span>Finalizar presentación</span>
          </button>
        )}
      </div>
    </div>
  );
};
