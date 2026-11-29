import { useState } from 'react';
import { Package } from 'lucide-react';
import { Product, SvgArtworkKey } from '../types/store';

interface ProductMediaProps {
  product: Product;
  className?: string;
}

function StudioVectorArtwork({ artwork }: { artwork: SvgArtworkKey }) {
  switch (artwork) {
    case 'termo':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="termoBody" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1F242D" />
              <stop offset="45%" stopColor="#323946" />
              <stop offset="100%" stopColor="#161A20" />
            </linearGradient>
            <linearGradient id="termoCap" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#9CA3AF" />
              <stop offset="50%" stopColor="#E5E7EB" />
              <stop offset="100%" stopColor="#6B7280" />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="204" rx="46" ry="9" fill="#D5D9E0" />
          {/* Handle ring */}
          <path
            d="M142 40 C142 26, 178 26, 178 40"
            fill="none"
            stroke="#1F242D"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Steel cap */}
          <rect x="137" y="40" width="46" height="18" rx="3" fill="url(#termoCap)" />
          {/* Neck */}
          <path d="M137 58 L126 76 L194 76 L183 58 Z" fill="#252B35" />
          {/* Main insulated cylinder */}
          <rect x="126" y="74" width="68" height="126" rx="10" fill="url(#termoBody)" />
          {/* Subtle accent band */}
          <rect x="126" y="168" width="68" height="6" fill="#D93818" />
          {/* Minimalist specular highlight */}
          <rect x="136" y="84" width="5" height="76" rx="2.5" fill="#FFFFFF" opacity="0.14" />
        </svg>
      );

    case 'reloj':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <ellipse cx="160" cy="186" rx="92" ry="11" fill="#D5D9E0" />
          {/* Stand feet */}
          <rect x="92" y="170" width="14" height="12" rx="3" fill="#1F242D" />
          <rect x="214" y="170" width="14" height="12" rx="3" fill="#1F242D" />
          {/* Main chassis */}
          <rect x="66" y="72" width="188" height="102" rx="14" fill="#1B1F27" />
          {/* Inner glass bezel */}
          <rect x="76" y="82" width="168" height="82" rx="9" fill="#0F1217" />
          {/* Top snooze bar */}
          <rect x="132" y="67" width="56" height="5" rx="2.5" fill="#D93818" />
          {/* Crisp digital readout */}
          <text
            x="160"
            y="134"
            textAnchor="middle"
            fill="#F9FAFB"
            fontSize="40"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="2"
          >
            07:30
          </text>
          <text
            x="160"
            y="153"
            textAnchor="middle"
            fill="#9CA3AF"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.5"
          >
            21°C · LUN
          </text>
        </svg>
      );

    case 'difusor':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="stoneDome" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#E5E7EB" />
              <stop offset="100%" stopColor="#CBD2DB" />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="194" rx="68" ry="11" fill="#D5D9E0" />
          {/* Mist wisps */}
          <path
            d="M156 54 C150 42, 166 32, 158 20"
            fill="none"
            stroke="#9CA3AF"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M168 58 C174 46, 162 36, 170 26"
            fill="none"
            stroke="#9CA3AF"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.45"
          />
          {/* Oak base ring */}
          <path d="M104 170 L216 170 L208 188 L112 188 Z" fill="#C79E74" />
          {/* Ceramic dome */}
          <path
            d="M102 170 C102 106, 126 66, 160 66 C194 66, 218 106, 218 170 Z"
            fill="url(#stoneDome)"
          />
          {/* Top diffuser aperture */}
          <ellipse cx="160" cy="67" rx="11" ry="3.5" fill="#9CA3AF" />
          {/* Subtle warm indicator */}
          <rect x="150" y="156" width="20" height="3" rx="1.5" fill="#D93818" opacity="0.85" />
        </svg>
      );

    case 'tarjetero':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <ellipse cx="160" cy="202" rx="64" ry="9" fill="#D5D9E0" />
          {/* Cards peeking out */}
          <rect x="118" y="42" width="84" height="58" rx="6" fill="#374151" />
          <rect x="124" y="50" width="84" height="58" rx="6" fill="#D93818" />
          <rect x="133" y="60" width="16" height="11" rx="2" fill="#FDE68A" opacity="0.9" />
          {/* Wallet sleeve */}
          <rect x="110" y="72" width="100" height="124" rx="11" fill="#181C23" />
          {/* Stitching detail */}
          <rect
            x="116"
            y="78"
            width="88"
            height="112"
            rx="8"
            fill="none"
            stroke="#374151"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          {/* Thumb cutout */}
          <path d="M142 152 A18 18 0 0 1 178 152" fill="#2A303C" />
          {/* MagSafe ring hint */}
          <circle cx="160" cy="118" r="14" fill="none" stroke="#4B5563" strokeWidth="1.5" opacity="0.6" />
        </svg>
      );

    case 'libretas':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <ellipse cx="158" cy="198" rx="88" ry="10" fill="#D5D9E0" />
          {/* Back notebook (stone gray) */}
          <rect x="84" y="50" width="96" height="134" rx="6" fill="#4B5563" />
          <rect x="84" y="50" width="12" height="134" rx="2" fill="#374151" />
          {/* Front notebook (charcoal) */}
          <rect x="116" y="64" width="96" height="130" rx="6" fill="#1B1F27" />
          <rect x="116" y="64" width="12" height="130" rx="2" fill="#111318" />
          {/* Elastic band */}
          <rect x="192" y="64" width="6" height="130" fill="#D93818" />
          {/* Label embossing */}
          <rect x="142" y="90" width="38" height="18" rx="2" fill="#272D38" />
          {/* Gel pen */}
          <rect x="230" y="66" width="10" height="114" rx="3" fill="#1F242D" />
          <polygon points="230,180 240,180 235,194" fill="#9CA3AF" />
          <rect x="239" y="78" width="4" height="30" rx="1.5" fill="#D93818" />
        </svg>
      );

    case 'generico':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <ellipse cx="160" cy="196" rx="76" ry="10" fill="#D5D9E0" />
          <rect x="104" y="66" width="112" height="122" rx="10" fill="#1F242D" />
          <rect x="114" y="76" width="92" height="102" rx="6" fill="#2A303C" />
          <rect x="136" y="106" width="48" height="6" rx="3" fill="#D93818" />
          <rect x="128" y="124" width="64" height="4" rx="2" fill="#9CA3AF" opacity="0.6" />
          <rect x="138" y="136" width="44" height="4" rx="2" fill="#9CA3AF" opacity="0.4" />
        </svg>
      );
  }
}

export function ProductMedia({ product, className = '' }: ProductMediaProps) {
  const [imgError, setImgError] = useState(false);

  if (product.imageSrc && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#F1F3F5] ${className}`}>
        <img
          src={product.imageSrc}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (product.svgArtwork) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#F1F3F5] p-4 ${className}`}
      >
        <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]">
          <StudioVectorArtwork artwork={product.svgArtwork} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center gap-2 bg-[#F1F3F5] p-6 text-[#6B7280] ${className}`}
    >
      <Package className="h-8 w-8 stroke-[1.5]" />
      <span className="text-center text-xs font-medium">{product.name}</span>
    </div>
  );
}
