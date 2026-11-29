import { FormEvent, useRef, useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { Category } from '../types/store';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: Category;
  onSelectCategory: (category: Category) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenSellerPanel: () => void;
}

export function Header({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  cartCount,
  onOpenCart,
  onOpenSellerPanel,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const clickTimestampsRef = useRef<number[]>([]);

  const navCategories: Category[] = ['Todas', ...CATEGORIES];

  const handleCategoryClick = (cat: Category) => {
    onSelectCategory(cat);
    setMobileMenuOpen(false);
    const catalogEl = document.getElementById('catalogo');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const catalogEl = document.getElementById('catalogo');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handleLogoPointerDown = () => {
    clearHoldTimer();
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      onOpenSellerPanel();
    }, 650);
  };

  const handleLogoClick = () => {
    onSelectCategory('Todas');
    const now = Date.now();
    clickTimestampsRef.current = [
      ...clickTimestampsRef.current.filter((ts) => now - ts < 1000),
      now,
    ];
    if (clickTimestampsRef.current.length >= 3) {
      clickTimestampsRef.current = [];
      onOpenSellerPanel();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#111827] hover:bg-[#F1F3F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93818] lg:hidden"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <a
            href="#inicio"
            onClick={handleLogoClick}
            onDoubleClick={(e) => {
              e.preventDefault();
              onOpenSellerPanel();
            }}
            onPointerDown={handleLogoPointerDown}
            onPointerUp={clearHoldTimer}
            onPointerLeave={clearHoldTimer}
            onPointerCancel={clearHoldTimer}
            className="select-none font-display text-xl font-extrabold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D93818]"
          >
            ANYER<span className="text-[#D93818]">]</span>
          </a>
        </div>

        {/* Zone 2: Category Navigation (Desktop) */}
        <nav
          aria-label="Categorías principales"
          className="hidden lg:flex items-center gap-6"
        >
          {navCategories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D93818] ${
                  isActive
                    ? 'text-[#111827]'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {cat === 'Todas' ? 'Catálogo' : cat}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#D93818]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Functional Search + Cart Action */}
        <div className="flex items-center gap-3 shrink-0">
          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden sm:flex items-center"
            role="search"
          >
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-[#6B7280]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar en el bazar..."
              aria-label="Buscar productos"
              className="h-10 w-48 md:w-60 rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] pl-9 pr-8 text-sm text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#111827] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2 inline-flex h-6 w-6 items-center justify-center rounded text-[#6B7280] hover:text-[#111827]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir carrito de compras (${cartCount} artículos)`}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-sm font-medium text-[#111827] transition-colors hover:border-[#111827] hover:bg-[#F8F9FB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93818] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4 text-[#111827]" aria-hidden="true" />
            <span className="hidden md:inline">Carrito</span>
            <span
              className={`inline-flex min-w-5 items-center justify-center rounded px-1.5 py-0.5 text-xs font-semibold tabular-nums ${
                cartCount > 0
                  ? 'bg-[#D93818] text-white'
                  : 'bg-[#F1F3F5] text-[#4B5563]'
              }`}
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu & Search Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="relative mb-4 sm:hidden" role="search">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar en el bazar..."
              aria-label="Buscar productos"
              className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] pl-9 pr-9 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#111827] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded text-[#6B7280]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>

          <nav aria-label="Categorías móviles" className="flex flex-col gap-1">
            {navCategories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`flex min-h-11 items-center justify-between rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F8F9FB] text-[#D93818]'
                      : 'text-[#111827] hover:bg-[#F8F9FB]'
                  }`}
                >
                  <span>{cat === 'Todas' ? 'Todo el catálogo' : cat}</span>
                  {isActive && <span className="text-xs font-medium">Activo</span>}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
