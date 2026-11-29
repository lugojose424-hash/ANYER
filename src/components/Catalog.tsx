import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, formatCurrency } from '../data/products';
import { Category, PriceRangeKey, Product, SortOption } from '../types/store';
import { ProductCard } from './ProductCard';

interface CatalogProps {
  products: Product[];
  totalCount: number;
  selectedCategory: Category;
  onSelectCategory: (category: Category) => void;
  priceRange: PriceRangeKey;
  onSelectPriceRange: (range: PriceRangeKey) => void;
  maxPrice: number;
  onMaxPriceChange: (price: number) => void;
  onlyDeals: boolean;
  onToggleOnlyDeals: () => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onResetFilters: () => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

const PRICE_PRESETS: { key: PriceRangeKey; label: string }[] = [
  { key: 'all', label: 'Todos los precios' },
  { key: 'under-25', label: 'Hasta $25' },
  { key: '25-55', label: '$25 – $55' },
  { key: 'over-55', label: 'Más de $55' },
];

export function Catalog({
  products,
  totalCount,
  selectedCategory,
  onSelectCategory,
  priceRange,
  onSelectPriceRange,
  maxPrice,
  onMaxPriceChange,
  onlyDeals,
  onToggleOnlyDeals,
  sortBy,
  onSortChange,
  searchQuery,
  onSearchChange,
  onResetFilters,
  onAddToCart,
  onQuickView,
}: CatalogProps) {
  const allCategories: Category[] = ['Todas', ...CATEGORIES];

  const hasActiveFilters =
    selectedCategory !== 'Todas' ||
    priceRange !== 'all' ||
    maxPrice < 100 ||
    onlyDeals ||
    searchQuery.trim().length > 0;

  return (
    <section id="catalogo" className="bg-[#F8F9FB] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#D93818] uppercase">
              Catálogo general
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
              Artículos seleccionados para cada espacio
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-[#4B5563] tabular-nums">
              Mostrando <strong className="font-semibold text-[#111827]">{products.length}</strong> de{' '}
              {totalCount} artículos
            </span>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-8 rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5">
          {/* Top row: Category segmented controls + Sort */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filtrar por categoría"
              className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#F1F3F5] p-1"
            >
              {allCategories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectCategory(cat)}
                    className={`min-h-9 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93818] sm:text-sm ${
                      isActive
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onToggleOnlyDeals}
                aria-pressed={onlyDeals}
                className={`min-h-10 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93818] sm:text-sm ${
                  onlyDeals
                    ? 'border-[#D93818] bg-[#D93818] text-white'
                    : 'border-[#E5E7EB] bg-white text-[#111827] hover:border-[#111827]'
                }`}
              >
                Solo ofertas del día
              </button>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-xs font-medium text-[#6B7280]">
                  Ordenar:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value as SortOption)}
                  className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827] focus:border-[#111827] focus:outline-none sm:text-sm"
                >
                  <option value="featured">Destacados</option>
                  <option value="price-asc">Menor precio</option>
                  <option value="price-desc">Mayor precio</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bottom row: Price range presets & max price slider */}
          <div className="mt-4 flex flex-col gap-4 border-t border-[#E5E7EB] pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] uppercase tracking-wide mr-1">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Precio:
              </span>
              {PRICE_PRESETS.map((preset) => {
                const isActive = priceRange === preset.key && maxPrice === 100;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => onSelectPriceRange(preset.key)}
                    className={`min-h-9 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'border-[#111827] bg-[#111827] text-white'
                        : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#111827] hover:text-[#111827]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3">
                <label
                  htmlFor="max-price-range"
                  className="text-xs font-medium text-[#4B5563] whitespace-nowrap"
                >
                  Tope: <strong className="text-[#111827] tabular-nums">{formatCurrency(maxPrice)}</strong>
                </label>
                <input
                  id="max-price-range"
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={maxPrice}
                  onChange={(e) => onMaxPriceChange(Number(e.target.value))}
                  className="h-2 w-32 cursor-pointer accent-[#D93818] sm:w-40"
                />
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-[#D93818] hover:underline cursor-pointer whitespace-nowrap"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Limpiar filtros</span>
                </button>
              )}
            </div>
          </div>

          {/* Active Search Indicator */}
          {searchQuery.trim() && (
            <div className="mt-3 flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-xs text-[#4B5563]">
              <span>
                Resultados para <strong className="text-[#111827]">“{searchQuery}”</strong>
              </span>
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="font-semibold text-[#D93818] hover:underline cursor-pointer"
              >
                Quitar búsqueda
              </button>
            </div>
          )}
        </div>

        {/* Product Grid or Empty State */}
        {products.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-[#E5E7EB] bg-white px-6 py-16 text-center">
            <Search className="h-9 w-9 text-[#9CA3AF]" aria-hidden="true" />
            <h3 className="mt-4 font-display text-lg font-bold text-[#111827]">
              No encontramos artículos con esos filtros
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[#4B5563]">
              Prueba ampliando el rango de precio, cambiando de categoría o borrando el término de búsqueda.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[#D93818] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B92D12] cursor-pointer"
            >
              Ver todos los productos
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
