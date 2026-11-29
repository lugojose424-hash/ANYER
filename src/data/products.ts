import { Product, ProductCategory, StoreConfig } from '../types/store';

export const CATEGORIES: ProductCategory[] = [
  'Hogar',
  'Tecnología',
  'Accesorios',
  'Variedades',
];

export const HERO_IMAGE_SRC = '/src/assets/images/hero_anyer_bazar_1795977748045.jpg';

export const STUDIO_IMAGE_OPTIONS: { label: string; value: string }[] = [
  { label: 'Lámpara LED Studio', value: '/src/assets/images/prod_lampara_escritorio_1795977747293.jpg' },
  { label: 'Audífonos Aura ANC', value: '/src/assets/images/prod_audifonos_inalambricos_1795977748137.jpg' },
  { label: 'Tetera Cerámica + Taza', value: '/src/assets/images/prod_tetera_ceramica_1795977748999.jpg' },
  { label: 'Mochila Urbana 18L', value: '/src/assets/images/prod_mochila_urbana_1795977749601.jpg' },
  { label: 'Set Organizador Aluminio', value: '/src/assets/images/prod_set_organizador_1795977749465.jpg' },
];

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  contact: {
    phonePrimary: '+52 55 4120 9876',
    phoneWhatsapp: '+52 55 8834 1102',
    email: 'hola@anyer.store',
    address: 'Av. Reforma Norte 418, Local B, Col. Centro',
    hours: 'Lun – Sáb · 09:00 a 20:00 h',
  },
  payment: {
    methods: [
      { id: 'pm-1', label: 'Tarjeta de crédito o débito (Visa / Mastercard)', enabled: true },
      { id: 'pm-2', label: 'Mercado Pago', enabled: true },
      { id: 'pm-3', label: 'Transferencia bancaria SPEI', enabled: true },
      { id: 'pm-4', label: 'Pago contra entrega (efectivo)', enabled: true },
    ],
    bankAccountInfo: 'Banco Nacional · CLABE: 012180015489230145 · Titular: ANYER Bazar S.A.',
    freeShippingThreshold: 60,
    standardShippingCost: 5.9,
  },
};

export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    sku: 'ANY-TEC-01',
    name: 'Lámpara LED Articulada Studio',
    category: 'Tecnología',
    price: 54.9,
    originalPrice: 69.0,
    isDailyDeal: true,
    description:
      'Lámpara de escritorio en aluminio anodizado con brazo articulado de doble eje, regulación táctil de 3 temperaturas de color (2700K–5500K) y puerto USB-C integrado.',
    specs: ['Aluminio anodizado mate', '3 modos de iluminación', 'Potencia LED 12W'],
    imageSrc: '/src/assets/images/prod_lampara_escritorio_1795977747293.jpg',
    inStock: true,
  },
  {
    id: 'prod-2',
    sku: 'ANY-TEC-02',
    name: 'Audífonos Inalámbricos Aura ANC',
    category: 'Tecnología',
    price: 89.0,
    originalPrice: 115.0,
    isDailyDeal: true,
    description:
      'Auriculares circumaurales Bluetooth 5.3 con cancelación activa de ruido híbrida, almohadillas de espuma viscoelástica y hasta 38 horas de autonomía continua.',
    specs: ['Cancelación activa ANC', '38 h de batería', 'Carga rápida USB-C'],
    imageSrc: '/src/assets/images/prod_audifonos_inalambricos_1795977748137.jpg',
    inStock: true,
  },
  {
    id: 'prod-3',
    sku: 'ANY-HOG-01',
    name: 'Tetera Cerámica Cuello de Cisne + Taza',
    category: 'Hogar',
    price: 42.5,
    description:
      'Set minimalista de gres cerámico esmaltado mate con mango de madera de haya y boquilla de precisión para infusiones o café filtrado. Incluye taza a juego con posavasos.',
    specs: ['Capacidad 750 ml', 'Cerámica libre de plomo', 'Mango madera natural'],
    imageSrc: '/src/assets/images/prod_tetera_ceramica_1795977748999.jpg',
    inStock: true,
  },
  {
    id: 'prod-4',
    sku: 'ANY-ACC-01',
    name: 'Mochila Urbana Impermeable 18L',
    category: 'Accesorios',
    price: 64.0,
    originalPrice: 78.0,
    isDailyDeal: true,
    description:
      'Mochila estructurada en lona técnica repelente al agua con compartimento acolchado para portátil de hasta 16 pulgadas, cierres sellados y bolsillo oculto trasero.',
    specs: ['Capacidad 18 litros', 'Compartimento laptop 16"', 'Tejido antidesgarro'],
    imageSrc: '/src/assets/images/prod_mochila_urbana_1795977749601.jpg',
    inStock: true,
  },
  {
    id: 'prod-5',
    sku: 'ANY-VAR-01',
    name: 'Set Organizador Valet de Aluminio',
    category: 'Variedades',
    price: 38.0,
    description:
      'Bandeja organizadora modular mecanizada en aluminio con base de fieltro acústico. Incluye bolígrafo metálico retráctil, libreta de lino y organizador compacto de llaves.',
    specs: ['Base de fieltro suave', 'Incluye libreta y bolígrafo', 'Dimensiones 24 × 19 cm'],
    imageSrc: '/src/assets/images/prod_set_organizador_1795977749465.jpg',
    inStock: true,
  },
  {
    id: 'prod-6',
    sku: 'ANY-ACC-02',
    name: 'Termo Térmico Doble Pared 750ml',
    category: 'Accesorios',
    price: 24.9,
    description:
      'Botella térmica de acero inoxidable 18/8 con recubrimiento texturizado antideslizante. Mantiene bebidas frías por 24 horas y calientes hasta por 12 horas sin condensación.',
    specs: ['Acero inoxidable 18/8', '24h frío / 12h calor', 'Tapa hermética sin BPA'],
    svgArtwork: 'termo',
    inStock: true,
  },
  {
    id: 'prod-7',
    sku: 'ANY-TEC-03',
    name: 'Reloj Despertador Digital Minimal',
    category: 'Tecnología',
    price: 29.5,
    description:
      'Reloj de mesa con pantalla LED de brillo adaptativo nocturno, sensor de temperatura ambiente, alarma dual progresiva y alimentación por cable USB o respaldo de batería.',
    specs: ['Brillo automático', 'Sensor de temperatura', 'Alarma doble silenciosa'],
    svgArtwork: 'reloj',
    inStock: true,
  },
  {
    id: 'prod-8',
    sku: 'ANY-HOG-02',
    name: 'Difusor Ultrasónico Piedra Mate',
    category: 'Hogar',
    price: 34.0,
    originalPrice: 44.0,
    isDailyDeal: true,
    description:
      'Difusor de aromas ultrasónico en acabado cerámica mate con temporizador de 1, 3 y 6 horas, apagado automático sin agua y luz cálida ambiental regulable.',
    specs: ['Depósito de 280 ml', 'Ultrasonido silencioso 22dB', 'Apagado automático'],
    svgArtwork: 'difusor',
    inStock: true,
  },
  {
    id: 'prod-9',
    sku: 'ANY-ACC-03',
    name: 'Tarjetero MagSafe Cuero Vegano',
    category: 'Accesorios',
    price: 19.9,
    description:
      'Portatarjetas magnético ultradelgado con capacidad para hasta 3 tarjetas, protección RFID integrada y ranura trasera para extracción rápida con un solo dedo.',
    specs: ['Imanes N52 de alta fijación', 'Protección RFID', 'Perfil de 4.5 mm'],
    svgArtwork: 'tarjetero',
    inStock: true,
  },
  {
    id: 'prod-10',
    sku: 'ANY-VAR-02',
    name: 'Kit Libretas Tapa Dura + Bolígrafos',
    category: 'Variedades',
    price: 16.5,
    description:
      'Dúo de cuadernos tamaño A5 con papel ahuesado de 120 g/m² resistente al traspaso de tinta, apertura plana de 180°, banda elástica y par de bolígrafos de gel fino 0.5 mm.',
    specs: ['Papel 120 g/m² (160 págs.)', '2 libretas A5 punteadas', '2 bolígrafos tinta gel'],
    svgArtwork: 'libretas',
    inStock: true,
  },
];

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
