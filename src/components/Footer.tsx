import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { CATEGORIES, formatCurrency } from '../data/products';
import { Category, StoreConfig } from '../types/store';

interface FooterProps {
  onSelectCategory: (category: Category) => void;
  onShowDeals: () => void;
  storeConfig: StoreConfig;
}

export function Footer({ onSelectCategory, onShowDeals, storeConfig }: FooterProps) {
  const { contact, payment } = storeConfig;
  const enabledPaymentMethods = payment.methods.filter((m) => m.enabled);

  const handleJumpToCatalog = (category: Category) => {
    onSelectCategory(category);
    const el = document.getElementById('catalogo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="border-t border-[#E5E7EB] bg-white text-[#111827]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand Summary */}
          <div>
            <a
              href="#inicio"
              className="font-display text-xl font-extrabold tracking-tight text-[#111827]"
            >
              ANYER<span className="text-[#D93818]">]</span>
            </a>
            <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
              Bazar contemporáneo y miscelánea en línea. Seleccionamos artículos prácticos para tu hogar, escritorio y rutina diaria.
            </p>
            <p className="mt-4 text-xs text-[#6B7280]">{contact.hours}</p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-display text-sm font-bold text-[#111827]">
              Enlaces rápidos
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#4B5563]">
              <li>
                <button
                  type="button"
                  onClick={() => handleJumpToCatalog('Todas')}
                  className="hover:text-[#D93818] transition-colors cursor-pointer"
                >
                  Catálogo completo
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onShowDeals}
                  className="hover:text-[#D93818] transition-colors cursor-pointer"
                >
                  Ofertas del día
                </button>
              </li>
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => handleJumpToCatalog(cat)}
                    className="hover:text-[#D93818] transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div>
            <h3 className="font-display text-sm font-bold text-[#111827]">
              Contacto
            </h3>
            <ul className="mt-3 space-y-3 text-sm text-[#4B5563]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6B7280]" aria-hidden="true" />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#6B7280]" aria-hidden="true" />
                <a
                  href={`tel:${contact.phonePrimary.replace(/\s+/g, '')}`}
                  className="hover:text-[#111827] transition-colors tabular-nums"
                >
                  {contact.phonePrimary}
                </a>
              </li>
              {contact.phoneWhatsapp.trim() && (
                <li className="flex items-center gap-2.5">
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#6B7280]" aria-hidden="true" />
                  <span className="tabular-nums">WhatsApp: {contact.phoneWhatsapp}</span>
                </li>
              )}
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#6B7280]" aria-hidden="true" />
                <a
                  href={`mailto:${contact.email}`}
                  className="hover:text-[#111827] transition-colors"
                >
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Payment Methods */}
          <div>
            <h3 className="font-display text-sm font-bold text-[#111827]">
              Métodos de pago aceptados
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#4B5563]">
              Procesamiento cifrado y opciones flexibles al recibir o en línea:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {enabledPaymentMethods.map((method) => (
                <span
                  key={method.id}
                  className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-[#F8F9FB] px-2.5 py-1.5 text-xs font-medium text-[#111827]"
                >
                  {method.label}
                </span>
              ))}
            </div>
            {payment.bankAccountInfo.trim() && (
              <p className="mt-3 text-[11px] leading-relaxed text-[#6B7280]">
                {payment.bankAccountInfo}
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#E5E7EB] pt-6 text-xs text-[#6B7280] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ANYER] Bazar &amp; Miscelánea. Todos los derechos reservados.</p>
          <p>
            Precios expresados en USD ·{' '}
            {payment.freeShippingThreshold === 0
              ? 'Envío gratis en todos los pedidos'
              : `Envío gratis en pedidos desde ${formatCurrency(payment.freeShippingThreshold)}`}
          </p>
        </div>
      </div>
    </footer>
  );
}
