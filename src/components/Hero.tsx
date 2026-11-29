import { useState } from 'react';
import { ArrowRight, RotateCcw, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { HERO_IMAGE_SRC, formatCurrency } from '../data/products';

interface HeroProps {
  onExploreCatalog: () => void;
  onViewDailyDeals: () => void;
  freeShippingThreshold: number;
}

export function Hero({
  onExploreCatalog,
  onViewDailyDeals,
  freeShippingThreshold,
}: HeroProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <section id="inicio" className="border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Offer Pitch */}
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="mb-3 text-xs font-semibold tracking-wider text-[#D93818] uppercase">
              Ofertas del día · Hasta 25% de descuento
            </p>

            <h1 className="font-display text-[clamp(2.15rem,4vw,3.25rem)] leading-[1.08] font-extrabold tracking-tight text-[#111827] text-balance">
              Todo lo esencial para tu día, en un solo bazar.
            </h1>

            <p className="mt-4 max-w-md text-base leading-relaxed text-[#4B5563]">
              Artículos seleccionados de hogar, tecnología, accesorios y variedades con diseño funcional, precios claros y despacho inmediato.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#D93818] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#B92D12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93818] cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Ver catálogo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onViewDailyDeals}
                className="inline-flex min-h-11 items-center rounded-lg border border-[#E5E7EB] bg-white px-5 py-3 text-sm font-semibold text-[#111827] transition-colors duration-150 hover:border-[#111827] hover:bg-[#F8F9FB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] cursor-pointer whitespace-nowrap shrink-0"
              >
                Ver ofertas de hoy
              </button>
            </div>
          </div>

          {/* Right Column: Hero Lifestyle Photography */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F1F3F5] lg:h-full lg:min-h-[380px]">
              {!heroImgError ? (
                <img
                  src={HERO_IMAGE_SRC}
                  alt="Colección destacada de bazar ANYER]: audífonos inalámbricos, tetera cerámica, lámpara de escritorio y bolso de lona"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-[#4B5563]">
                  <ShoppingBag className="h-10 w-10 text-[#D93818]" />
                  <p className="font-display text-lg font-bold text-[#111827]">
                    Selección de Bazar ANYER]
                  </p>
                  <p className="text-sm text-[#4B5563]">
                    Hogar · Tecnología · Accesorios · Variedades
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-medium text-white">
                <span>Colección destacada · Stock disponible</span>
                <span className="tabular-nums">Desde $16.50</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Store Guarantee Strip Below Split */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#E5E7EB] pt-6 sm:grid-cols-4">
          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#D93818]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#111827]">
                {freeShippingThreshold === 0
                  ? 'Envío gratis en todo'
                  : `Envío gratis desde ${formatCurrency(freeShippingThreshold)}`}
              </p>
              <p className="text-xs text-[#6B7280]">Entrega a domicilio en 24–48h</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D93818]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#111827]">Compra protegida</p>
              <p className="text-xs text-[#6B7280]">Múltiples métodos de pago</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-[#D93818]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#111827]">Cambios sin costo</p>
              <p className="text-xs text-[#6B7280]">Hasta 30 días tras tu compra</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShoppingBag className="mt-0.5 h-4 w-4 shrink-0 text-[#D93818]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#111827]">Bazar multipropósito</p>
              <p className="text-xs text-[#6B7280]">Productos probados uno a uno</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
