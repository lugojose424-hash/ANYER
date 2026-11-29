import { useEffect, useMemo, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { Catalog } from './components/Catalog';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductModal } from './components/ProductModal';
import { SellerPanelModal } from './components/SellerPanelModal';
import { DEFAULT_STORE_CONFIG, PRODUCTS } from './data/products';
import {
  CartItem,
  Category,
  PriceRangeKey,
  Product,
  SortOption,
  StoreConfig,
} from './types/store';

const CART_STORAGE_KEY = 'anyer_store_cart_v1';

export default function App() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);

  // Seller Bearer token is kept strictly in React memory (never persisted to browser storage)
  const [sellerToken, setSellerToken] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSellerOpen, setIsSellerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Todas');
  const [priceRange, setPriceRange] = useState<PriceRangeKey>('all');
  const [maxPrice, setMaxPrice] = useState<number>(100);
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/store')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
        if (data.storeConfig && data.storeConfig.contact && data.storeConfig.payment) {
          setStoreConfig(data.storeConfig);
        }
      })
      .catch(() => {
        // Fallback silently to initial defaults if offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const maxCatalogSlider = useMemo(() => {
    const highest = Math.max(...products.map((p) => p.price), 100);
    return Math.ceil(highest / 10) * 10;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (selectedCategory !== 'Todas' && product.category !== selectedCategory) {
        return false;
      }

      if (onlyDeals && !product.isDailyDeal) {
        return false;
      }

      if (priceRange === 'under-25' && product.price > 25) {
        return false;
      }
      if (priceRange === '25-55' && (product.price < 25 || product.price > 55)) {
        return false;
      }
      if (priceRange === 'over-55' && product.price <= 55) {
        return false;
      }

      if (maxPrice < 100 && product.price > maxPrice) {
        return false;
      }

      if (query) {
        const searchable = `${product.name} ${product.category} ${product.description}`.toLowerCase();
        if (!searchable.includes(query)) {
          return false;
        }
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, searchQuery, selectedCategory, onlyDeals, priceRange, maxPrice, sortBy]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (!product.inStock) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    setToastMessage(`${product.name} agregado al carrito`);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const persistProductsToServer = async (nextProducts: Product[]) => {
    if (!sellerToken) return;
    const res = await fetch('/api/store/products', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sellerToken}`,
      },
      body: JSON.stringify({ products: nextProducts }),
    });
    if (res.status === 401) {
      setSellerToken(null);
    }
  };

  const persistConfigToServer = async (nextConfig: StoreConfig) => {
    if (!sellerToken) return;
    const res = await fetch('/api/store/config', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sellerToken}`,
      },
      body: JSON.stringify({ storeConfig: nextConfig }),
    });
    if (res.status === 401) {
      setSellerToken(null);
    }
  };

  const handleSaveProduct = (savedProduct: Product) => {
    const exists = products.some((p) => p.id === savedProduct.id);
    const nextProducts = exists
      ? products.map((p) => (p.id === savedProduct.id ? savedProduct : p))
      : [savedProduct, ...products];

    setProducts(nextProducts);
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === savedProduct.id
          ? { ...item, product: savedProduct }
          : item
      )
    );
    void persistProductsToServer(nextProducts);
  };

  const handleDeleteProduct = (productId: string) => {
    const nextProducts = products.filter((p) => p.id !== productId);
    setProducts(nextProducts);
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    if (quickViewProduct?.id === productId) {
      setQuickViewProduct(null);
    }
    void persistProductsToServer(nextProducts);
  };

  const handleUpdateStoreConfig = (nextConfig: StoreConfig) => {
    setStoreConfig(nextConfig);
    void persistConfigToServer(nextConfig);
  };

  const handleResetAllStoreData = async () => {
    setProducts(PRODUCTS);
    setStoreConfig(DEFAULT_STORE_CONFIG);
    if (!sellerToken) return;
    try {
      const res = await fetch('/api/store/reset', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      });
      if (res.status === 401) {
        setSellerToken(null);
      }
    } catch {
      // Ignore network errors
    }
  };

  const handleSelectPricePreset = (range: PriceRangeKey) => {
    setPriceRange(range);
    setMaxPrice(100);
  };

  const handleMaxPriceChange = (price: number) => {
    setMaxPrice(price);
    setPriceRange('all');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Todas');
    setPriceRange('all');
    setMaxPrice(100);
    setOnlyDeals(false);
    setSortBy('featured');
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('catalogo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleShowDailyDeals = () => {
    setSelectedCategory('Todas');
    setPriceRange('all');
    setMaxPrice(100);
    setOnlyDeals(true);
    scrollToCatalog();
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111827]">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSellerPanel={() => setIsSellerOpen(true)}
      />

      <main className="flex-1">
        <Hero
          onExploreCatalog={scrollToCatalog}
          onViewDailyDeals={handleShowDailyDeals}
          freeShippingThreshold={storeConfig.payment.freeShippingThreshold}
        />

        <Catalog
          products={filteredProducts}
          totalCount={products.length}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          priceRange={priceRange}
          onSelectPriceRange={handleSelectPricePreset}
          maxPrice={Math.min(maxPrice, maxCatalogSlider)}
          onMaxPriceChange={handleMaxPriceChange}
          onlyDeals={onlyDeals}
          onToggleOnlyDeals={() => setOnlyDeals((prev) => !prev)}
          sortBy={sortBy}
          onSortChange={setSortBy}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onResetFilters={handleResetFilters}
          onAddToCart={(product) => handleAddToCart(product, 1)}
          onQuickView={setQuickViewProduct}
        />
      </main>

      <Footer
        onSelectCategory={(cat) => {
          setOnlyDeals(false);
          setSelectedCategory(cat);
        }}
        onShowDeals={handleShowDailyDeals}
        storeConfig={storeConfig}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        paymentConfig={storeConfig.payment}
      />

      <ProductModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <SellerPanelModal
        isOpen={isSellerOpen}
        onClose={() => setIsSellerOpen(false)}
        sellerToken={sellerToken}
        onAuthTokenChange={setSellerToken}
        products={products}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        storeConfig={storeConfig}
        onUpdateStoreConfig={handleUpdateStoreConfig}
        onResetAll={handleResetAllStoreData}
      />

      {/* Non-intrusive Cart Toast */}
      {toastMessage && !isCartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#111827] px-4 py-3 text-sm text-white shadow-lg"
        >
          <Check className="h-4 w-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
          <span className="max-w-[220px] truncate">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#FCA5A5] hover:text-white cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            Ver carrito
          </button>
        </div>
      )}
    </div>
  );
}
