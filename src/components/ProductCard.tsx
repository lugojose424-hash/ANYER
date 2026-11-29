import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { formatCurrency } from '../data/products';
import { Product } from '../types/store';
import { ProductMedia } from './ProductMedia';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart, onQuickView }: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => {
      setJustAdded(false);
    }, 1100);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Media (65-75% visual anchor) */}
      <button
        type="button"
        onClick={() => onQuickView(product)}
        aria-label={`Ver detalles de ${product.name}`}
        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D93818] cursor-pointer"
      >
        <ProductMedia product={product} className="aspect-[4/3] w-full" />
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        {/* Unboxed clean metadata */}
        <div className="flex items-center gap-2 text-xs font-medium tracking-wide uppercase">
          <span className="text-[#6B7280]">{product.category}</span>
          {product.isDailyDeal && product.inStock && (
            <>
              <span aria-hidden="true" className="text-[#D1D5DB]">
                ·
              </span>
              <span className="font-semibold text-[#D93818]">Oferta del día</span>
            </>
          )}
          {!product.inStock && (
            <>
              <span aria-hidden="true" className="text-[#D1D5DB]">
                ·
              </span>
              <span className="font-semibold text-[#6B7280]">Agotado</span>
            </>
          )}
        </div>

        {/* Product Title */}
        <h3 className="mt-1.5 font-display text-base leading-snug font-semibold text-[#111827]">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="text-left transition-colors hover:text-[#D93818] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93818] cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        {/* Price Row (aligned across cards) */}
        <div className="mt-auto pt-3 flex items-baseline gap-2.5">
          <span className="text-[17px] font-bold text-[#111827] tabular-nums">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-sm text-[#6B7280] line-through tabular-nums">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Buy Button */}
        <button
          type="button"
          onClick={handleAdd}
          disabled={!product.inStock}
          className={`mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93818] whitespace-nowrap ${
            !product.inStock
              ? 'cursor-not-allowed bg-[#F1F3F5] text-[#6B7280]'
              : justAdded
              ? 'cursor-pointer bg-[#111827] text-white'
              : 'cursor-pointer bg-[#D93818] text-white hover:bg-[#B92D12]'
          }`}
        >
          {!product.inStock ? (
            <span>Sin stock</span>
          ) : justAdded ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Agregado</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Agregar al carrito</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
