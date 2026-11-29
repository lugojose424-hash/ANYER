import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  Package,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, STUDIO_IMAGE_OPTIONS, formatCurrency } from '../data/products';
import {
  PaymentMethodConfig,
  Product,
  ProductCategory,
  StoreConfig,
  SvgArtworkKey,
} from '../types/store';
import { ProductMedia } from './ProductMedia';

interface SellerPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  sellerToken: string | null;
  onAuthTokenChange: (token: string | null) => void;
  products: Product[];
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  storeConfig: StoreConfig;
  onUpdateStoreConfig: (config: StoreConfig) => void;
  onResetAll: () => void;
}

type SellerTab = 'catalog' | 'payment' | 'contact' | 'security';
type AuthView = 'loading' | 'setup' | 'login' | 'recover';

interface SellerAuthStatus {
  isConfigured: boolean;
  managedByEnv: boolean;
  recoveryQuestion: string | null;
  hasBackupKey: boolean;
  hasEnvRecoveryKey: boolean;
  authenticated: boolean;
}

const SVG_ARTWORK_OPTIONS: { label: string; value: SvgArtworkKey }[] = [
  { label: 'Estudio genérico', value: 'generico' },
  { label: 'Termo térmico', value: 'termo' },
  { label: 'Reloj digital', value: 'reloj' },
  { label: 'Difusor mate', value: 'difusor' },
  { label: 'Tarjetero', value: 'tarjetero' },
  { label: 'Kit libretas', value: 'libretas' },
];

function createEmptyProduct(): Product {
  const randomCode = Math.floor(100 + Math.random() * 900);
  return {
    id: `prod-${Date.now()}`,
    sku: `ANY-NEW-${randomCode}`,
    name: '',
    category: 'Variedades',
    price: 25,
    originalPrice: undefined,
    isDailyDeal: false,
    description: '',
    specs: ['Garantía de 30 días', 'Calidad verificada'],
    svgArtwork: 'generico',
    inStock: true,
  };
}

export function SellerPanelModal({
  isOpen,
  onClose,
  sellerToken,
  onAuthTokenChange,
  products,
  onSaveProduct,
  onDeleteProduct,
  storeConfig,
  onUpdateStoreConfig,
  onResetAll,
}: SellerPanelModalProps) {
  const [authStatus, setAuthStatus] = useState<SellerAuthStatus | null>(null);
  const [authView, setAuthView] = useState<AuthView>('loading');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Setup state
  const [setupPasscode, setSetupPasscode] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [setupQuestion, setSetupQuestion] = useState('¿Cuál es el nombre de tu tienda o ciudad?');
  const [setupAnswer, setSetupAnswer] = useState('');
  const [showSetupPass, setShowSetupPass] = useState(false);

  // One-time backup key banner right after setup or regeneration
  const [generatedBackupKey, setGeneratedBackupKey] = useState<string | null>(null);
  const [copiedBackupKey, setCopiedBackupKey] = useState(false);

  // Login state
  const [loginPasscode, setLoginPasscode] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Recovery state
  const [recoveryMode, setRecoveryMode] = useState<'question' | 'backupKey'>('question');
  const [recoveryInput, setRecoveryInput] = useState('');
  const [recoveryNewPass, setRecoveryNewPass] = useState('');
  const [recoveryConfirmPass, setRecoveryConfirmPass] = useState('');
  const [showRecoveryPass, setShowRecoveryPass] = useState(false);

  // Security tab state (change password & update recovery)
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');
  const [securityMsg, setSecurityMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [editQuestion, setEditQuestion] = useState('');
  const [editAnswer, setEditAnswer] = useState('');

  // Seller Dashboard tabs & catalog editor state
  const [activeTab, setActiveTab] = useState<SellerTab>('catalog');
  const [sellerSearch, setSellerSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [mediaMode, setMediaMode] = useState<'photo' | 'svg'>('photo');
  const [specsText, setSpecsText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [newMethodLabel, setNewMethodLabel] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const fetchAuthStatus = async (tokenOverride?: string | null) => {
    const activeToken = tokenOverride !== undefined ? tokenOverride : sellerToken;
    try {
      const res = await fetch('/api/seller/status', {
        headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : {},
      });
      if (!res.ok) throw new Error('status error');
      const data = (await res.json()) as SellerAuthStatus;
      setAuthStatus(data);
      if (data.recoveryQuestion) {
        setEditQuestion(data.recoveryQuestion);
      }
      if (!data.isConfigured) {
        setAuthView('setup');
      } else if (!data.authenticated) {
        if (activeToken) {
          onAuthTokenChange(null);
        }
        setAuthView('login');
        if (!data.recoveryQuestion && (data.hasBackupKey || data.hasEnvRecoveryKey)) {
          setRecoveryMode('backupKey');
        }
      }
    } catch {
      setAuthError('No se pudo conectar con el servidor de autenticación.');
      setAuthView('login');
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setEditingProduct(null);
      setConfirmDeleteId(null);
      setConfirmReset(false);
      setAuthError(null);
      setSecurityMsg(null);
      setLoginPasscode('');
      return;
    }
    setAuthView('loading');
    void fetchAuthStatus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingProduct) {
          setEditingProduct(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, editingProduct, onClose]);

  useEffect(() => {
    if (!savedNotice) return;
    const t = window.setTimeout(() => setSavedNotice(null), 2200);
    return () => window.clearTimeout(t);
  }, [savedNotice]);

  if (!isOpen) return null;

  const showSaved = (msg: string) => setSavedNotice(msg);

  const handleCopyBackupKey = async (keyText: string) => {
    try {
      await navigator.clipboard.writeText(keyText);
      setCopiedBackupKey(true);
      window.setTimeout(() => setCopiedBackupKey(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (setupPasscode.trim().length < 4) {
      setAuthError('La clave debe tener al menos 4 caracteres.');
      return;
    }
    if (setupPasscode.trim() !== setupConfirm.trim()) {
      setAuthError('Las claves ingresadas no coinciden.');
      return;
    }
    if (setupQuestion.trim().length < 5 || setupAnswer.trim().length < 2) {
      setAuthError('Completa la pregunta y respuesta de recuperación.');
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const res = await fetch('/api/seller/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passcode: setupPasscode.trim(),
          recoveryQuestion: setupQuestion.trim(),
          recoveryAnswer: setupAnswer.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'No se pudo configurar la clave.');
        return;
      }

      onAuthTokenChange(data.token);
      setGeneratedBackupKey(data.backupKey);
      setSetupPasscode('');
      setSetupConfirm('');
      setSetupAnswer('');
      await fetchAuthStatus(data.token);
    } catch {
      setAuthError('Error de conexión al guardar la clave.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!loginPasscode.trim()) {
      setAuthError('Ingresa tu clave de vendedor.');
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const res = await fetch('/api/seller/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: loginPasscode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Clave incorrecta.');
        return;
      }

      onAuthTokenChange(data.token);
      setLoginPasscode('');
      await fetchAuthStatus(data.token);
    } catch {
      setAuthError('Error de conexión al validar la clave.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleRecoverSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!recoveryInput.trim()) {
      setAuthError('Ingresa el dato de recuperación.');
      return;
    }
    if (recoveryNewPass.trim().length < 4) {
      setAuthError('La nueva clave debe tener al menos 4 caracteres.');
      return;
    }
    if (recoveryNewPass.trim() !== recoveryConfirmPass.trim()) {
      setAuthError('Las claves nuevas no coinciden.');
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const res = await fetch('/api/seller/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: recoveryMode,
          recoveryInput: recoveryInput.trim(),
          newPasscode: recoveryNewPass.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'No se pudo recuperar el acceso.');
        return;
      }

      onAuthTokenChange(data.token);
      setRecoveryInput('');
      setRecoveryNewPass('');
      setRecoveryConfirmPass('');
      showSaved('Clave restablecida');
      await fetchAuthStatus(data.token);
    } catch {
      setAuthError('Error de conexión al recuperar la clave.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleChangePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSecurityMsg(null);
    if (!sellerToken) return;

    if (newPass.trim().length < 4) {
      setSecurityMsg({ type: 'err', text: 'La nueva clave debe tener al menos 4 caracteres.' });
      return;
    }
    if (newPass.trim() !== confirmNewPass.trim()) {
      setSecurityMsg({ type: 'err', text: 'Las claves nuevas no coinciden.' });
      return;
    }

    try {
      const res = await fetch('/api/seller/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sellerToken}`,
        },
        body: JSON.stringify({
          currentPasscode: currentPass.trim(),
          newPasscode: newPass.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSecurityMsg({ type: 'err', text: data.error || 'Error al cambiar la clave.' });
        return;
      }

      setCurrentPass('');
      setNewPass('');
      setConfirmNewPass('');
      setSecurityMsg({ type: 'ok', text: 'Clave de vendedor actualizada correctamente.' });
      showSaved('Clave actualizada');
    } catch {
      setSecurityMsg({ type: 'err', text: 'No se pudo conectar con el servidor.' });
    }
  };

  const handleUpdateRecoverySubmit = async (
    e: FormEvent,
    regenerateBackupKey = false
  ) => {
    e.preventDefault();
    setSecurityMsg(null);
    if (!sellerToken) return;

    try {
      const res = await fetch('/api/seller/update-recovery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sellerToken}`,
        },
        body: JSON.stringify({
          recoveryQuestion: editQuestion.trim(),
          recoveryAnswer: editAnswer.trim() || undefined,
          regenerateBackupKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSecurityMsg({ type: 'err', text: data.error || 'No se pudo actualizar.' });
        return;
      }

      setEditAnswer('');
      if (data.backupKey) {
        setGeneratedBackupKey(data.backupKey);
      }
      setSecurityMsg({
        type: 'ok',
        text: regenerateBackupKey
          ? 'Nueva llave maestra generada. Guárdala en un lugar seguro.'
          : 'Opciones de recuperación actualizadas.',
      });
      await fetchAuthStatus(sellerToken);
    } catch {
      setSecurityMsg({ type: 'err', text: 'Error de conexión al guardar recuperación.' });
    }
  };

  const handleLogoutSeller = () => {
    onAuthTokenChange(null);
    setGeneratedBackupKey(null);
    setAuthView('login');
  };

  const openEditor = (product: Product | null) => {
    const target = product ? { ...product } : createEmptyProduct();
    setEditingProduct(target);
    setMediaMode(!product || target.imageSrc ? 'photo' : 'svg');
    setSpecsText(target.specs.join('\n'));
    setUploadError(null);
  };

  const resizeImageToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
        img.onload = () => {
          const maxDimension = 900;
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            if (width >= height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('No se pudo procesar la imagen en este navegador.'));
            return;
          }
          ctx.fillStyle = '#F1F3F5';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Selecciona un archivo de imagen válido (JPG, PNG o WebP).');
      e.target.value = '';
      return;
    }

    setUploadError(null);
    setIsProcessingImage(true);
    try {
      const optimizedDataUrl = await resizeImageToDataUrl(file);
      setMediaMode('photo');
      setEditingProduct((prev) =>
        prev ? { ...prev, imageSrc: optimizedDataUrl, svgArtwork: undefined } : prev
      );
      showSaved('Imagen cargada');
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Error al procesar la imagen.'
      );
    } finally {
      setIsProcessingImage(false);
      e.target.value = '';
    }
  };

  const handleProductFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.trim()) return;

    const parsedSpecs = specsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const resolvedImageSrc =
      mediaMode === 'photo' && editingProduct.imageSrc?.trim()
        ? editingProduct.imageSrc.trim()
        : undefined;

    const cleanProduct: Product = {
      ...editingProduct,
      name: editingProduct.name.trim(),
      sku: editingProduct.sku.trim() || `ANY-${Date.now().toString().slice(-4)}`,
      price: Math.max(0.5, Number(editingProduct.price) || 0),
      originalPrice:
        editingProduct.originalPrice && editingProduct.originalPrice > editingProduct.price
          ? Number(editingProduct.originalPrice)
          : undefined,
      description:
        editingProduct.description.trim() ||
        'Artículo seleccionado del catálogo general ANYER].',
      specs: parsedSpecs.length > 0 ? parsedSpecs : ['Artículo verificado'],
      imageSrc: resolvedImageSrc,
      svgArtwork: resolvedImageSrc
        ? undefined
        : editingProduct.svgArtwork || 'generico',
    };

    onSaveProduct(cleanProduct);
    setEditingProduct(null);
    showSaved('Producto actualizado en el catálogo');
  };

  const handleContactChange = (
    field: keyof StoreConfig['contact'],
    value: string
  ) => {
    onUpdateStoreConfig({
      ...storeConfig,
      contact: {
        ...storeConfig.contact,
        [field]: value,
      },
    });
    showSaved('Contacto actualizado');
  };

  const handlePaymentFieldChange = (
    field: 'bankAccountInfo' | 'freeShippingThreshold' | 'standardShippingCost',
    value: string | number
  ) => {
    onUpdateStoreConfig({
      ...storeConfig,
      payment: {
        ...storeConfig.payment,
        [field]: value,
      },
    });
    showSaved('Información de pago actualizada');
  };

  const handleTogglePaymentMethod = (id: string) => {
    const updated = storeConfig.payment.methods.map((m) =>
      m.id === id ? { ...m, enabled: !m.enabled } : m
    );
    onUpdateStoreConfig({
      ...storeConfig,
      payment: { ...storeConfig.payment, methods: updated },
    });
    showSaved('Método de pago actualizado');
  };

  const handleRenamePaymentMethod = (id: string, label: string) => {
    const updated = storeConfig.payment.methods.map((m) =>
      m.id === id ? { ...m, label } : m
    );
    onUpdateStoreConfig({
      ...storeConfig,
      payment: { ...storeConfig.payment, methods: updated },
    });
  };

  const handleRemovePaymentMethod = (id: string) => {
    if (storeConfig.payment.methods.length <= 1) return;
    const updated = storeConfig.payment.methods.filter((m) => m.id !== id);
    onUpdateStoreConfig({
      ...storeConfig,
      payment: { ...storeConfig.payment, methods: updated },
    });
    showSaved('Método eliminado');
  };

  const handleAddPaymentMethod = (e: FormEvent) => {
    e.preventDefault();
    const label = newMethodLabel.trim();
    if (!label) return;
    const nextMethod: PaymentMethodConfig = {
      id: `pm-${Date.now()}`,
      label,
      enabled: true,
    };
    onUpdateStoreConfig({
      ...storeConfig,
      payment: {
        ...storeConfig.payment,
        methods: [...storeConfig.payment.methods, nextMethod],
      },
    });
    setNewMethodLabel('');
    showSaved('Método de pago agregado');
  };

  const filteredSellerProducts = products.filter((p) => {
    const q = sellerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const isAuthenticated = Boolean(sellerToken && authStatus?.authenticated);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Módulo de vendedor ANYER]"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl ${
          isAuthenticated ? 'max-w-4xl' : 'max-w-md'
        }`}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E7EB] bg-[#111827] px-5 py-4 text-white">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[#FCA5A5] uppercase">
              Acceso privado · Modo vendedor
            </p>
            <h2 className="font-display text-lg font-bold tracking-tight truncate">
              {isAuthenticated
                ? 'Panel de administración ANYER]'
                : authView === 'setup'
                ? 'Configura tu clave de vendedor'
                : authView === 'recover'
                ? 'Recuperar clave de acceso'
                : 'Acceso protegido'}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {savedNotice && isAuthenticated && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#86EFAC]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {savedNotice}
              </span>
            )}
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogoutSeller}
                title="Bloquear módulo"
                aria-label="Bloquear módulo de vendedor"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 px-2.5 text-xs font-medium text-white/90 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Bloquear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel de vendedor"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* AUTH GATE VIEWS (WHEN NOT AUTHENTICATED) */}
        {!isAuthenticated && (
          <div className="overflow-y-auto p-5 sm:p-6">
            {authView === 'loading' && (
              <div className="py-10 text-center text-sm text-[#4B5563]">
                Verificando acceso...
              </div>
            )}

            {/* FIRST-RUN SETUP VIEW */}
            {authView === 'setup' && (
              <form onSubmit={handleSetupSubmit} className="space-y-4">
                <div className="rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] p-3.5 text-xs leading-relaxed text-[#4B5563]">
                  Esta es la primera vez que abres el módulo de vendedor. Define una clave personal y una pregunta secreta para recuperarla si algún día la olvidas.
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#D93818]/30 bg-[#D93818]/5 px-3 py-2 text-xs font-medium text-[#D93818]"
                  >
                    {authError}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="setup-pass"
                    className="mb-1.5 block text-xs font-semibold text-[#111827]"
                  >
                    Nueva clave de vendedor (mín. 4 caracteres)
                  </label>
                  <div className="relative">
                    <input
                      id="setup-pass"
                      type={showSetupPass ? 'text' : 'password'}
                      required
                      minLength={4}
                      value={setupPasscode}
                      onChange={(e) => setSetupPasscode(e.target.value)}
                      placeholder="Crea tu clave privada"
                      className="h-11 w-full rounded-lg border border-[#E5E7EB] pl-3.5 pr-10 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSetupPass((v) => !v)}
                      aria-label={showSetupPass ? 'Ocultar clave' : 'Mostrar clave'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                    >
                      {showSetupPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="setup-confirm"
                    className="mb-1.5 block text-xs font-semibold text-[#111827]"
                  >
                    Confirmar clave
                  </label>
                  <input
                    id="setup-confirm"
                    type={showSetupPass ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={setupConfirm}
                    onChange={(e) => setSetupConfirm(e.target.value)}
                    placeholder="Repite la clave"
                    className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                  />
                </div>

                <div className="border-t border-[#E5E7EB] pt-3">
                  <label
                    htmlFor="setup-question"
                    className="mb-1.5 block text-xs font-semibold text-[#111827]"
                  >
                    Pregunta secreta de recuperación
                  </label>
                  <input
                    id="setup-question"
                    type="text"
                    required
                    minLength={5}
                    value={setupQuestion}
                    onChange={(e) => setSetupQuestion(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setup-answer"
                    className="mb-1.5 block text-xs font-semibold text-[#111827]"
                  >
                    Respuesta de recuperación
                  </label>
                  <input
                    id="setup-answer"
                    type="text"
                    required
                    minLength={2}
                    value={setupAnswer}
                    onChange={(e) => setSetupAnswer(e.target.value)}
                    placeholder="Ej. Ciudad de México"
                    className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D93818] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B92D12] disabled:opacity-60 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{isSubmittingAuth ? 'Guardando...' : 'Guardar clave y entrar'}</span>
                </button>
              </form>
            )}

            {/* LOGIN VIEW */}
            {authView === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] p-3.5">
                  <Lock className="h-5 w-5 shrink-0 text-[#D93818]" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-[#4B5563]">
                    Ingresa tu clave de vendedor para modificar el catálogo, métodos de pago o números de contacto.
                  </p>
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#D93818]/30 bg-[#D93818]/5 px-3 py-2 text-xs font-medium text-[#D93818]"
                  >
                    {authError}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="login-pass"
                    className="mb-1.5 block text-xs font-semibold text-[#111827]"
                  >
                    Clave de vendedor
                  </label>
                  <div className="relative">
                    <input
                      id="login-pass"
                      type={showLoginPass ? 'text' : 'password'}
                      autoFocus
                      required
                      value={loginPasscode}
                      onChange={(e) => setLoginPasscode(e.target.value)}
                      placeholder="••••••••"
                      className="h-11 w-full rounded-lg border border-[#E5E7EB] pl-3.5 pr-10 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPass((v) => !v)}
                      aria-label={showLoginPass ? 'Ocultar clave' : 'Mostrar clave'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                    >
                      {showLoginPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#D93818] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B92D12] disabled:opacity-60 cursor-pointer"
                >
                  {isSubmittingAuth ? 'Verificando...' : 'Entrar al módulo'}
                </button>

                {!authStatus?.managedByEnv ? (
                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError(null);
                        setAuthView('recover');
                      }}
                      className="text-xs font-semibold text-[#4B5563] underline-offset-4 hover:text-[#D93818] hover:underline cursor-pointer"
                    >
                      ¿Olvidaste tu clave? Recupérala aquí
                    </button>
                  </div>
                ) : (
                  <p className="text-center text-[11px] text-[#6B7280]">
                    Clave gestionada mediante la variable de entorno SELLER_PASSCODE.
                  </p>
                )}
              </form>
            )}

            {/* RECOVERY VIEW */}
            {authView === 'recover' && (
              <form onSubmit={handleRecoverSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#111827]">
                    Método de recuperación
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setAuthView('login');
                    }}
                    className="text-xs font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer"
                  >
                    Volver al acceso
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!authStatus?.recoveryQuestion}
                    onClick={() => setRecoveryMode('question')}
                    className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-40 ${
                      recoveryMode === 'question'
                        ? 'border-[#111827] bg-[#111827] text-white'
                        : 'border-[#E5E7EB] text-[#4B5563]'
                    }`}
                  >
                    Pregunta secreta
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecoveryMode('backupKey')}
                    className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      recoveryMode === 'backupKey'
                        ? 'border-[#111827] bg-[#111827] text-white'
                        : 'border-[#E5E7EB] text-[#4B5563]'
                    }`}
                  >
                    Llave maestra
                  </button>
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#D93818]/30 bg-[#D93818]/5 px-3 py-2 text-xs font-medium text-[#D93818]"
                  >
                    {authError}
                  </p>
                )}

                {recoveryMode === 'question' ? (
                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-[#111827]">
                      {authStatus?.recoveryQuestion}
                    </p>
                    <input
                      type="text"
                      required
                      value={recoveryInput}
                      onChange={(e) => setRecoveryInput(e.target.value)}
                      placeholder="Escribe tu respuesta secreta"
                      className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="recover-backup"
                      className="mb-1.5 block text-xs font-semibold text-[#111827]"
                    >
                      Llave maestra de respaldo (ANY-REC-...)
                    </label>
                    <input
                      id="recover-backup"
                      type="text"
                      required
                      value={recoveryInput}
                      onChange={(e) => setRecoveryInput(e.target.value)}
                      placeholder="ANY-REC-XXXX-XXXX"
                      className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3.5 font-mono-nums text-sm uppercase text-[#111827] focus:border-[#111827] focus:outline-none"
                    />
                  </div>
                )}

                <div className="border-t border-[#E5E7EB] pt-3 space-y-3">
                  <div>
                    <label
                      htmlFor="recover-new-pass"
                      className="mb-1.5 block text-xs font-semibold text-[#111827]"
                    >
                      Nueva clave de vendedor
                    </label>
                    <div className="relative">
                      <input
                        id="recover-new-pass"
                        type={showRecoveryPass ? 'text' : 'password'}
                        required
                        minLength={4}
                        value={recoveryNewPass}
                        onChange={(e) => setRecoveryNewPass(e.target.value)}
                        placeholder="Mínimo 4 caracteres"
                        className="h-11 w-full rounded-lg border border-[#E5E7EB] pl-3.5 pr-10 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRecoveryPass((v) => !v)}
                        aria-label={showRecoveryPass ? 'Ocultar clave' : 'Mostrar clave'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                      >
                        {showRecoveryPass ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="recover-confirm-pass"
                      className="mb-1.5 block text-xs font-semibold text-[#111827]"
                    >
                      Confirmar nueva clave
                    </label>
                    <input
                      id="recover-confirm-pass"
                      type={showRecoveryPass ? 'text' : 'password'}
                      required
                      minLength={4}
                      value={recoveryConfirmPass}
                      onChange={(e) => setRecoveryConfirmPass(e.target.value)}
                      placeholder="Repite tu nueva clave"
                      className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#D93818] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B92D12] disabled:opacity-60 cursor-pointer"
                >
                  {isSubmittingAuth ? 'Restableciendo...' : 'Restablecer clave y entrar'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* AUTHENTICATED SELLER PANEL */}
        {isAuthenticated && (
          <>
            {/* One-Time Backup Recovery Key Banner */}
            {generatedBackupKey && (
              <div className="flex flex-col gap-2 border-b border-[#E5E7EB] bg-[#FEF2F2] px-5 py-3 text-xs text-[#111827] sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-semibold text-[#D93818]">
                    Llave maestra de respaldo (guárdala por si olvidas tu clave):
                  </span>{' '}
                  <code className="ml-1 rounded bg-white px-2 py-0.5 font-mono-nums font-bold border border-[#E5E7EB]">
                    {generatedBackupKey}
                  </code>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleCopyBackupKey(generatedBackupKey)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-semibold text-[#111827] hover:border-[#111827] cursor-pointer"
                  >
                    {copiedBackupKey ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                        <span>Copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGeneratedBackupKey(null)}
                    className="text-xs font-medium text-[#6B7280] hover:text-[#111827] cursor-pointer"
                  >
                    Ocultar
                  </button>
                </div>
              </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-[#E5E7EB] bg-[#F8F9FB] px-5 py-2.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('catalog');
                  setEditingProduct(null);
                }}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 sm:text-sm ${
                  activeTab === 'catalog'
                    ? 'bg-white text-[#111827] shadow-xs border border-[#E5E7EB]'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                <Package className="h-4 w-4 text-[#D93818]" aria-hidden="true" />
                <span>Catálogo ({products.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('payment')}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 sm:text-sm ${
                  activeTab === 'payment'
                    ? 'bg-white text-[#111827] shadow-xs border border-[#E5E7EB]'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                <CreditCard className="h-4 w-4 text-[#D93818]" aria-hidden="true" />
                <span>Información de pago</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('contact')}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 sm:text-sm ${
                  activeTab === 'contact'
                    ? 'bg-white text-[#111827] shadow-xs border border-[#E5E7EB]'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                <Phone className="h-4 w-4 text-[#D93818]" aria-hidden="true" />
                <span>Números de contacto</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSecurityMsg(null);
                  setActiveTab('security');
                }}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 sm:text-sm ${
                  activeTab === 'security'
                    ? 'bg-white text-[#111827] shadow-xs border border-[#E5E7EB]'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                <KeyRound className="h-4 w-4 text-[#D93818]" aria-hidden="true" />
                <span>Clave y seguridad</span>
              </button>
            </div>

            {/* Body Content */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {/* TAB 1: CATALOG */}
              {activeTab === 'catalog' && !editingProduct && (
                <div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 sm:max-w-xs">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={sellerSearch}
                        onChange={(e) => setSellerSearch(e.target.value)}
                        placeholder="Filtrar por nombre, SKU o categoría..."
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] pl-9 pr-3 text-sm text-[#111827] focus:border-[#111827] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => openEditor(null)}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#D93818] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#B92D12] cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Nuevo artículo</span>
                    </button>
                  </div>

                  <div className="mt-5 divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB]">
                    {filteredSellerProducts.length === 0 ? (
                      <p className="p-8 text-center text-sm text-[#4B5563]">
                        No hay productos que coincidan con tu búsqueda.
                      </p>
                    ) : (
                      filteredSellerProducts.map((product) => (
                        <div
                          key={product.id}
                          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <ProductMedia
                              product={product}
                              className="h-14 w-18 shrink-0 rounded-lg border border-[#E5E7EB]"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                                <span className="font-medium uppercase">{product.category}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-nums">{product.sku}</span>
                                {product.isDailyDeal && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-semibold text-[#D93818]">
                                      Oferta del día
                                    </span>
                                  </>
                                )}
                                {!product.inStock && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-semibold text-[#B91C1C]">Agotado</span>
                                  </>
                                )}
                              </div>
                              <p className="mt-0.5 truncate text-sm font-semibold text-[#111827]">
                                {product.name}
                              </p>
                              <p className="text-sm font-bold text-[#111827] tabular-nums">
                                {formatCurrency(product.price)}
                                {product.originalPrice && (
                                  <span className="ml-2 text-xs font-normal text-[#6B7280] line-through">
                                    {formatCurrency(product.originalPrice)}
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditor(product)}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#111827] cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Editar</span>
                            </button>

                            {confirmDeleteId === product.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteProduct(product.id);
                                  setConfirmDeleteId(null);
                                  showSaved('Producto eliminado');
                                }}
                                className="inline-flex min-h-9 items-center rounded-lg bg-[#D93818] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B92D12] cursor-pointer"
                              >
                                Confirmar
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                aria-label={`Eliminar ${product.name}`}
                                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#6B7280] hover:border-[#D93818] hover:text-[#D93818] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Eliminar</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 1 SUBVIEW: PRODUCT EDITOR FORM */}
              {activeTab === 'catalog' && editingProduct && (
                <form onSubmit={handleProductFormSubmit} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                    <h3 className="font-display text-base font-bold text-[#111827]">
                      {products.some((p) => p.id === editingProduct.id)
                        ? `Editar: ${editingProduct.name}`
                        : 'Agregar nuevo artículo al catálogo'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="text-xs font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer"
                    >
                      Volver a la lista
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Nombre del producto
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        placeholder="Ej. Cafetera Francesa Vidrio 600ml"
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                          Categoría
                        </label>
                        <select
                          value={editingProduct.category}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              category: e.target.value as ProductCategory,
                            })
                          }
                          className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                          SKU
                        </label>
                        <input
                          type="text"
                          value={editingProduct.sku}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, sku: e.target.value })
                          }
                          className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 font-mono-nums text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Precio actual ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.50"
                        required
                        value={editingProduct.price}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            price: Number(e.target.value),
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Precio anterior opcional ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={editingProduct.originalPrice ?? ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            originalPrice: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        placeholder="Sin descuento"
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col justify-end gap-2 pb-1">
                      <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingProduct.isDailyDeal)}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              isDailyDeal: e.target.checked,
                            })
                          }
                          className="accent-[#D93818]"
                        />
                        <span>Mostrar en Ofertas del día</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProduct.inStock}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              inStock: e.target.checked,
                            })
                          }
                          className="accent-[#D93818]"
                        />
                        <span>Disponible en stock</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                      Descripción
                    </label>
                    <textarea
                      rows={2}
                      value={editingProduct.description}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, description: e.target.value })
                      }
                      placeholder="Describe materiales, medidas y uso principal..."
                      className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Especificaciones (una por línea)
                      </label>
                      <textarea
                        rows={3}
                        value={specsText}
                        onChange={(e) => setSpecsText(e.target.value)}
                        className="w-full rounded-lg border border-[#E5E7EB] p-3 text-xs text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                    </div>

                    <div>
                      <span className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Imagen del producto
                      </span>
                      <div className="flex items-center gap-2 mb-2.5">
                        <button
                          type="button"
                          onClick={() => setMediaMode('photo')}
                          className={`rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                            mediaMode === 'photo'
                              ? 'border-[#111827] bg-[#111827] text-white'
                              : 'border-[#E5E7EB] text-[#4B5563]'
                          }`}
                        >
                          Galería / Foto
                        </button>
                        <button
                          type="button"
                          onClick={() => setMediaMode('svg')}
                          className={`rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                            mediaMode === 'svg'
                              ? 'border-[#111827] bg-[#111827] text-white'
                              : 'border-[#E5E7EB] text-[#4B5563]'
                          }`}
                        >
                          Ilustración de estudio
                        </button>
                      </div>

                      {mediaMode === 'photo' ? (
                        <div className="space-y-2.5">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageFileChange}
                            className="sr-only"
                            aria-label="Subir imagen desde galería o PC"
                          />

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={isProcessingImage}
                              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-dashed border-[#9CA3AF] bg-[#F8F9FB] px-3 py-2 text-xs font-semibold text-[#111827] transition-colors hover:border-[#D93818] hover:bg-white cursor-pointer disabled:opacity-60"
                            >
                              <ImagePlus className="h-4 w-4 text-[#D93818]" aria-hidden="true" />
                              <span>
                                {isProcessingImage
                                  ? 'Procesando imagen...'
                                  : 'Subir desde galería o PC'}
                              </span>
                            </button>

                            {editingProduct.imageSrc && (
                              <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F1F3F5]">
                                <img
                                  src={editingProduct.imageSrc}
                                  alt="Vista previa"
                                  className="h-full w-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingProduct({ ...editingProduct, imageSrc: '' })
                                  }
                                  aria-label="Quitar imagen"
                                  className="absolute right-0.5 top-0.5 inline-flex h-5 w-5 items-center justify-center rounded bg-black/70 text-white hover:bg-[#D93818] cursor-pointer"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            )}
                          </div>

                          {uploadError && (
                            <p role="alert" className="text-xs font-medium text-[#D93818]">
                              {uploadError}
                            </p>
                          )}

                          <select
                            value={
                              STUDIO_IMAGE_OPTIONS.some(
                                (opt) => opt.value === editingProduct.imageSrc
                              )
                                ? editingProduct.imageSrc ?? ''
                                : ''
                            }
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                imageSrc: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-xs text-[#111827]"
                          >
                            <option value="">O elegir foto de estudio incluida...</option>
                            {STUDIO_IMAGE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          <input
                            type="text"
                            value={
                              editingProduct.imageSrc?.startsWith('data:image/')
                                ? ''
                                : editingProduct.imageSrc ?? ''
                            }
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                imageSrc: e.target.value,
                              })
                            }
                            placeholder="O pegar URL externa de imagen..."
                            className="h-9 w-full rounded-lg border border-[#E5E7EB] px-2.5 text-xs text-[#111827]"
                          />
                        </div>
                      ) : (
                        <select
                          value={editingProduct.svgArtwork ?? 'generico'}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              svgArtwork: e.target.value as SvgArtworkKey,
                            })
                          }
                          className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-xs text-[#111827]"
                        >
                          {SVG_ARTWORK_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] pt-4">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="inline-flex min-h-10 items-center rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#111827] hover:bg-[#F8F9FB] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="inline-flex min-h-10 items-center rounded-lg bg-[#D93818] px-5 py-2 text-sm font-semibold text-white hover:bg-[#B92D12] cursor-pointer"
                    >
                      Guardar artículo
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: PAYMENT & SHIPPING */}
              {activeTab === 'payment' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Envío gratis a partir de ($)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={storeConfig.payment.freeShippingThreshold}
                        onChange={(e) =>
                          handlePaymentFieldChange(
                            'freeShippingThreshold',
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Costo de envío estándar ($)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={storeConfig.payment.standardShippingCost}
                        onChange={(e) =>
                          handlePaymentFieldChange(
                            'standardShippingCost',
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                      Datos bancarios / instrucciones de pago (visible al finalizar compra)
                    </label>
                    <textarea
                      rows={2}
                      value={storeConfig.payment.bankAccountInfo}
                      onChange={(e) =>
                        handlePaymentFieldChange('bankAccountInfo', e.target.value)
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                    />
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
                      Métodos de pago activos en tienda y checkout
                    </h3>
                    <div className="mt-3 space-y-2">
                      {storeConfig.payment.methods.map((method) => (
                        <div
                          key={method.id}
                          className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2"
                        >
                          <input
                            type="checkbox"
                            checked={method.enabled}
                            onChange={() => handleTogglePaymentMethod(method.id)}
                            aria-label={`Activar ${method.label}`}
                            className="h-4 w-4 accent-[#D93818] cursor-pointer"
                          />
                          <input
                            type="text"
                            value={method.label}
                            onChange={(e) =>
                              handleRenamePaymentMethod(method.id, e.target.value)
                            }
                            className="h-8 flex-1 rounded border border-transparent bg-transparent px-2 text-sm text-[#111827] focus:border-[#E5E7EB] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemovePaymentMethod(method.id)}
                            disabled={storeConfig.payment.methods.length <= 1}
                            aria-label={`Eliminar ${method.label}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#6B7280] hover:text-[#D93818] disabled:opacity-30 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleAddPaymentMethod} className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={newMethodLabel}
                        onChange={(e) => setNewMethodLabel(e.target.value)}
                        placeholder="Agregar nuevo método (ej. PayPal, Pago móvil...)"
                        className="h-10 flex-1 rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F2937] cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Agregar</span>
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 3: CONTACT NUMBERS & INFO */}
              {activeTab === 'contact' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Teléfono principal de tienda
                      </label>
                      <input
                        type="tel"
                        value={storeConfig.contact.phonePrimary}
                        onChange={(e) =>
                          handleContactChange('phonePrimary', e.target.value)
                        }
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Número de WhatsApp / Pedidos
                      </label>
                      <input
                        type="tel"
                        value={storeConfig.contact.phoneWhatsapp}
                        onChange={(e) =>
                          handleContactChange('phoneWhatsapp', e.target.value)
                        }
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Correo electrónico de contacto
                      </label>
                      <input
                        type="email"
                        value={storeConfig.contact.email}
                        onChange={(e) => handleContactChange('email', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                        Horario de atención
                      </label>
                      <input
                        type="text"
                        value={storeConfig.contact.hours}
                        onChange={(e) => handleContactChange('hours', e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                      Dirección física del bazar
                    </label>
                    <input
                      type="text"
                      value={storeConfig.contact.address}
                      onChange={(e) => handleContactChange('address', e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* TAB 4: SECURITY (CHANGE PASSWORD & RECOVERY) */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  {securityMsg && (
                    <div
                      role="status"
                      className={`rounded-lg border px-4 py-3 text-xs font-medium ${
                        securityMsg.type === 'ok'
                          ? 'border-[#16A34A]/30 bg-[#F0FDF4] text-[#15803D]'
                          : 'border-[#D93818]/30 bg-[#FEF2F2] text-[#D93818]'
                      }`}
                    >
                      {securityMsg.text}
                    </div>
                  )}

                  {authStatus?.managedByEnv ? (
                    <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FB] p-4 text-sm text-[#4B5563]">
                      La clave del vendedor está configurada mediante la variable de entorno{' '}
                      <code className="font-mono-nums font-semibold text-[#111827]">
                        SELLER_PASSCODE
                      </code>
                      . Para cambiarla desde aquí, deja esa variable vacía en los secretos del proyecto.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                      {/* Change Password Form */}
                      <form
                        onSubmit={handleChangePasswordSubmit}
                        className="space-y-4 rounded-xl border border-[#E5E7EB] p-4 sm:p-5"
                      >
                        <h3 className="font-display text-sm font-bold text-[#111827]">
                          Cambiar clave de vendedor
                        </h3>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                            Clave actual
                          </label>
                          <input
                            type="password"
                            required
                            value={currentPass}
                            onChange={(e) => setCurrentPass(e.target.value)}
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                            Nueva clave (mín. 4 caracteres)
                          </label>
                          <input
                            type="password"
                            required
                            minLength={4}
                            value={newPass}
                            onChange={(e) => setNewPass(e.target.value)}
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                            Confirmar nueva clave
                          </label>
                          <input
                            type="password"
                            required
                            minLength={4}
                            value={confirmNewPass}
                            onChange={(e) => setConfirmNewPass(e.target.value)}
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-[#D93818] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B92D12] cursor-pointer sm:text-sm"
                        >
                          Actualizar clave
                        </button>
                      </form>

                      {/* Update Recovery Question & Backup Key */}
                      <form
                        onSubmit={(e) => void handleUpdateRecoverySubmit(e, false)}
                        className="space-y-4 rounded-xl border border-[#E5E7EB] p-4 sm:p-5"
                      >
                        <h3 className="font-display text-sm font-bold text-[#111827]">
                          Opciones de recuperación
                        </h3>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                            Pregunta secreta
                          </label>
                          <input
                            type="text"
                            required
                            minLength={5}
                            value={editQuestion}
                            onChange={(e) => setEditQuestion(e.target.value)}
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-[#111827]">
                            Nueva respuesta (opcional, deja vacío para mantener la actual)
                          </label>
                          <input
                            type="text"
                            value={editAnswer}
                            onChange={(e) => setEditAnswer(e.target.value)}
                            placeholder="Escribe nueva respuesta si deseas cambiarla"
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                          />
                        </div>

                        <div className="flex flex-col gap-2 pt-1">
                          <button
                            type="submit"
                            className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F2937] cursor-pointer sm:text-sm"
                          >
                            Guardar pregunta de recuperación
                          </button>

                          <button
                            type="button"
                            onClick={(e) => void handleUpdateRecoverySubmit(e, true)}
                            className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:border-[#111827] cursor-pointer"
                          >
                            <KeyRound className="h-3.5 w-3.5 text-[#D93818]" aria-hidden="true" />
                            <span>Generar nueva llave maestra de respaldo</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Action Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#F8F9FB] px-5 py-3.5">
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#111827]">
                    ¿Restaurar catálogo y ajustes iniciales?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                      setEditingProduct(null);
                      showSaved('Valores restaurados');
                    }}
                    className="rounded-md bg-[#D93818] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B92D12] cursor-pointer"
                  >
                    Sí, restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#4B5563] cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#D93818] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Restaurar valores de fábrica</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-10 items-center rounded-lg bg-[#111827] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1F2937] cursor-pointer sm:text-sm"
              >
                Listo, volver a la tienda
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
