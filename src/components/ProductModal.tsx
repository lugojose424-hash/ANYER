import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { formatCurrency } from '../data/products';
import { Product } from '../types/store';
import { ProductMedia } from './ProductMedia';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const handleConfirmAdd = () => {
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar vista rápida"
          className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 text-[#111827] shadow-xs hover:bg-[#F1F3F5] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <ProductMedia product={product} className="aspect-[4/3] w-full md:h-full" />

        <div className="flex flex-col p-6 sm:p-7">
          <div className="flex items-center gap-2 text-xs font-medium text-[#6B7280] uppercase">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">{product.sku}</span>
          </div>

          <h2 className="mt-2 font-display text-xl font-bold text-[#111827] sm:text-2xl">
            {product.name}
          </h2>

          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-[#111827] tabular-nums">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-[#6B7280] line-through tabular-nums">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#4B5563]">{product.description}</p>

          <ul className="mt-4 space-y-1.5 border-t border-[#E5E7EB] pt-4 text-xs text-[#4B5563]">
            {product.specs.map((spec) => (
              <li key={spec} className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#D93818]" aria-hidden="true" />
                <span>{spec}</span>
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-6 flex items-center gap-3">
            <div className="inline-flex h-11 items-center rounded-lg border border-[#E5E7EB] bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Disminuir cantidad"
                className="inline-flex h-11 w-10 items-center justify-center text-[#111827] hover:bg-[#F8F9FB] cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Aumentar cantidad"
                className="inline-flex h-11 w-10 items-center justify-center text-[#111827] hover:bg-[#F8F9FB] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleConfirmAdd}
              disabled={!product.inStock}
              className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
                product.inStock
                  ? 'cursor-pointer bg-[#D93818] text-white hover:bg-[#B92D12]'
                  : 'cursor-not-allowed bg-[#F1F3F5] text-[#6B7280]'
              }`}
            >
              {product.inStock ? 'Agregar al carrito' : 'Sin stock'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
