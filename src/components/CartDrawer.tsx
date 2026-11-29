import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatCurrency } from '../data/products';
import { CartItem, OrderReceipt, StoreConfig } from '../types/store';
import { ProductMedia } from './ProductMedia';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  paymentConfig: StoreConfig['payment'];
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  paymentConfig,
}: CartDrawerProps) {
  const enabledMethods = paymentConfig.methods.filter((m) => m.enabled);
  const fallbackMethods =
    enabledMethods.length > 0
      ? enabledMethods
      : [{ id: 'fallback', label: 'Pago contra entrega (efectivo)', enabled: true }];

  const [step, setStep] = useState<DrawerStep>('cart');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(fallbackMethods[0].label);
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (!fallbackMethods.some((m) => m.label === paymentMethod)) {
      setPaymentMethod(fallbackMethods[0].label);
    }
  }, [fallbackMethods, paymentMethod]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const freeThreshold = paymentConfig.freeShippingThreshold;
  const qualifiesFreeShipping =
    subtotal >= freeThreshold || subtotal === 0 || freeThreshold === 0;
  const shippingCost = qualifiesFreeShipping ? 0 : paymentConfig.standardShippingCost;
  const total = subtotal + shippingCost;
  const missingForFreeShipping = Math.max(0, freeThreshold - subtotal);
  const shippingProgress =
    freeThreshold > 0 ? Math.min(100, (subtotal / freeThreshold) * 100) : 100;

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      setFormError('Por favor completa todos los campos de envío para confirmar tu pedido.');
      return;
    }

    setFormError('');
    const orderNum = `ANY-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReceipt: OrderReceipt = {
      orderNumber: orderNum,
      customerName: customerName.trim(),
      email: email.trim(),
      address: address.trim(),
      paymentMethod,
      items: [...items],
      subtotal,
      shipping: shippingCost,
      total,
      createdAt: new Date().toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setReceipt(newReceipt);
    onClearCart();
    setStep('confirmed');
  };

  const handleCloseAndReset = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setReceipt(null);
      setCustomerName('');
      setEmail('');
      setPhone('');
      setAddress('');
    }
    onClose();
  };

  const isTransferSelected = paymentMethod.toLowerCase().includes('transfer');

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px] transition-opacity"
        onClick={handleCloseAndReset}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Volver al carrito"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#111827] hover:bg-[#F1F3F5] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold text-[#111827]">
              {step === 'cart' && `Tu carrito (${totalCount})`}
              {step === 'checkout' && 'Finalizar compra'}
              {step === 'confirmed' && 'Pedido confirmado'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseAndReset}
            aria-label="Cerrar carrito"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F1F3F5] hover:text-[#111827] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step 1: Cart Items View */}
        {step === 'cart' && (
          <>
            {items.length > 0 && (
              <div className="border-b border-[#E5E7EB] bg-[#F8F9FB] px-5 py-3">
                <p className="text-xs font-medium text-[#111827]">
                  {qualifiesFreeShipping ? (
                    <span>¡Tienes envío gratis en este pedido!</span>
                  ) : (
                    <span>
                      Te faltan{' '}
                      <strong className="font-semibold text-[#D93818] tabular-nums">
                        {formatCurrency(missingForFreeShipping)}
                      </strong>{' '}
                      para obtener envío gratis.
                    </span>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                  <div
                    className="h-full bg-[#D93818] transition-all duration-300"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F1F3F5] text-[#6B7280]">
                    <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[#111827]">
                    Tu carrito está vacío
                  </h3>
                  <p className="mt-1.5 max-w-xs text-sm text-[#4B5563]">
                    Explora nuestro bazar y agrega artículos de hogar, tecnología o accesorios.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseAndReset}
                    className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[#D93818] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B92D12] cursor-pointer"
                  >
                    Explorar catálogo
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E5E7EB]">
                  {items.map(({ product, quantity }) => (
                    <li key={product.id} className="flex gap-4 py-4 first:pt-1">
                      <ProductMedia
                        product={product}
                        className="h-20 w-24 shrink-0 rounded-lg border border-[#E5E7EB]"
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-medium text-[#6B7280] uppercase">
                              {product.category}
                            </p>
                            <h3 className="text-sm font-semibold leading-snug text-[#111827]">
                              {product.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`Eliminar ${product.name}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#6B7280] hover:bg-[#F1F3F5] hover:text-[#D93818] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-auto flex items-center justify-between pt-3">
                          <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-white">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, -1)}
                              aria-label={`Disminuir cantidad de ${product.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center text-[#111827] hover:bg-[#F8F9FB] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span
                              className="min-w-8 text-center text-sm font-semibold text-[#111827] tabular-nums"
                              aria-live="polite"
                            >
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, 1)}
                              aria-label={`Aumentar cantidad de ${product.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center text-[#111827] hover:bg-[#F8F9FB] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[#111827] tabular-nums">
                            {formatCurrency(product.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#E5E7EB] bg-white px-5 py-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#4B5563]">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#111827] tabular-nums">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#4B5563]">
                    <span>Envío estimado</span>
                    <span className="font-medium text-[#111827] tabular-nums">
                      {shippingCost === 0 ? 'Gratis' : formatCurrency(shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E5E7EB] pt-2.5 text-base font-bold text-[#111827]">
                    <span>Total a pagar</span>
                    <span className="tabular-nums">{formatCurrency(total)}</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#D93818] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B92D12] cursor-pointer"
                  >
                    Finalizar compra
                  </button>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="inline-flex min-h-9 w-full items-center justify-center text-xs font-medium text-[#6B7280] hover:text-[#111827] cursor-pointer"
                  >
                    Vaciar carrito
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex flex-1 flex-col overflow-y-auto">
            <div className="flex-1 space-y-4 px-5 py-5">
              <div className="rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] p-3.5 text-sm">
                <div className="flex items-center justify-between font-semibold text-[#111827]">
                  <span>Resumen ({totalCount} artículos)</span>
                  <span className="tabular-nums">{formatCurrency(total)}</span>
                </div>
                <p className="mt-1 text-xs text-[#4B5563]">
                  Incluye {shippingCost === 0 ? 'envío gratuito' : `envío estándar (${formatCurrency(shippingCost)})`}.
                </p>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#D93818]/30 bg-[#D93818]/5 px-3.5 py-2.5 text-xs font-medium text-[#D93818]"
                >
                  {formError}
                </p>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="mb-1.5 block text-xs font-semibold text-[#111827]"
                >
                  Nombre completo
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. Valeria Mendoza"
                  className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-email"
                    className="mb-1.5 block text-xs font-semibold text-[#111827]"
                  >
                    Correo electrónico
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="valeria@correo.com"
                    className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="mb-1.5 block text-xs font-semibold text-[#111827]"
                  >
                    Teléfono
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+52 55 1234 5678"
                    className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="mb-1.5 block text-xs font-semibold text-[#111827]"
                >
                  Dirección de entrega
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Calle, número, colonia y código postal"
                  className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold text-[#111827]">
                  Método de pago
                </span>
                <div className="space-y-2">
                  {fallbackMethods.map((method) => (
                    <label
                      key={method.id}
                      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                        paymentMethod === method.label
                          ? 'border-[#111827] bg-[#F8F9FB] font-medium text-[#111827]'
                          : 'border-[#E5E7EB] text-[#4B5563] hover:border-[#9CA3AF]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.label}
                        checked={paymentMethod === method.label}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="accent-[#D93818]"
                      />
                      <span>{method.label}</span>
                    </label>
                  ))}
                </div>

                {isTransferSelected && paymentConfig.bankAccountInfo.trim() && (
                  <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] p-3 text-xs text-[#4B5563]">
                    <p className="font-semibold text-[#111827]">Datos para transferencia:</p>
                    <p className="mt-1 leading-relaxed">{paymentConfig.bankAccountInfo}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-[#E5E7EB] bg-white px-5 py-4">
              <button
                type="submit"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#D93818] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B92D12] cursor-pointer"
              >
                Confirmar pedido · {formatCurrency(total)}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation Receipt */}
        {step === 'confirmed' && receipt && (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-5 py-6">
            <div>
              <div className="flex items-center gap-3 text-[#111827]">
                <CheckCircle2 className="h-7 w-7 text-[#16A34A]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#16A34A]">
                    Compra registrada
                  </p>
                  <h3 className="font-display text-lg font-bold">
                    Pedido #{receipt.orderNumber} confirmado
                  </h3>
                </div>
              </div>

              <p className="mt-3 text-sm text-[#4B5563]">
                Gracias, <strong className="text-[#111827]">{receipt.customerName}</strong>. Enviamos los detalles de seguimiento a <span className="text-[#111827]">{receipt.email}</span>.
              </p>

              <div className="mt-6 rounded-xl border border-[#E5E7EB] bg-[#F8F9FB] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  Resumen del recibo
                </p>
                <ul className="mt-3 space-y-2 border-b border-[#E5E7EB] pb-3 text-sm">
                  {receipt.items.map(({ product, quantity }) => (
                    <li key={product.id} className="flex justify-between gap-2 text-[#111827]">
                      <span className="truncate">
                        {quantity}× {product.name}
                      </span>
                      <span className="shrink-0 font-medium tabular-nums">
                        {formatCurrency(product.price * quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#4B5563]">
                    <span>Envío</span>
                    <span className="tabular-nums">
                      {receipt.shipping === 0 ? 'Gratis' : formatCurrency(receipt.shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-[#111827]">
                    <span>Total pagado</span>
                    <span className="tabular-nums">{formatCurrency(receipt.total)}</span>
                  </div>
                </div>

                <div className="mt-4 border-t border-[#E5E7EB] pt-3 text-xs text-[#4B5563] space-y-1">
                  <p>
                    <strong className="text-[#111827]">Entrega:</strong> {receipt.address}
                  </p>
                  <p>
                    <strong className="text-[#111827]">Pago:</strong> {receipt.paymentMethod}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseAndReset}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#111827] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1F2937] cursor-pointer"
            >
              Seguir comprando
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
