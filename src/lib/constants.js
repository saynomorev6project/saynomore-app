/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * APPLICATION CONSTANTS
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ── USER ROLES ──────────────────────────────────────────────────────────────────

export const USER_ROLES = {
  MASTER: 'master',
  ADMIN: 'admin',
  MANAGER: 'manager',
  STAFF: 'staff',
  VIEWER: 'viewer',
}

export const USER_ROLE_LABELS = {
  [USER_ROLES.MASTER]: 'Master',
  [USER_ROLES.ADMIN]: 'Admin',
  [USER_ROLES.MANAGER]: 'Manager',
  [USER_ROLES.STAFF]: 'Staff',
  [USER_ROLES.VIEWER]: 'Viewer',
}

export const USER_ROLE_OPTIONS = [
  { value: USER_ROLES.MASTER, label: USER_ROLE_LABELS[USER_ROLES.MASTER] },
  { value: USER_ROLES.ADMIN, label: USER_ROLE_LABELS[USER_ROLES.ADMIN] },
  { value: USER_ROLES.MANAGER, label: USER_ROLE_LABELS[USER_ROLES.MANAGER] },
  { value: USER_ROLES.STAFF, label: USER_ROLE_LABELS[USER_ROLES.STAFF] },
  { value: USER_ROLES.VIEWER, label: USER_ROLE_LABELS[USER_ROLES.VIEWER] },
]

// ── CUSTOMER TYPES ──────────────────────────────────────────────────────────────

export const CUSTOMER_TYPES = {
  RETAIL: 'retail',
  TRADE: 'trade',
  WHOLESALE: 'wholesale',
  DISTRIBUTOR: 'distributor',
  CORPORATE: 'corporate',
}

export const CUSTOMER_TYPE_LABELS = {
  [CUSTOMER_TYPES.RETAIL]: 'Retail',
  [CUSTOMER_TYPES.TRADE]: 'Trade',
  [CUSTOMER_TYPES.WHOLESALE]: 'Wholesale',
  [CUSTOMER_TYPES.DISTRIBUTOR]: 'Distributor',
  [CUSTOMER_TYPES.CORPORATE]: 'Corporate',
}

export const CUSTOMER_TYPE_OPTIONS = [
  { value: CUSTOMER_TYPES.RETAIL, label: CUSTOMER_TYPE_LABELS[CUSTOMER_TYPES.RETAIL] },
  { value: CUSTOMER_TYPES.TRADE, label: CUSTOMER_TYPE_LABELS[CUSTOMER_TYPES.TRADE] },
  { value: CUSTOMER_TYPES.WHOLESALE, label: CUSTOMER_TYPE_LABELS[CUSTOMER_TYPES.WHOLESALE] },
  { value: CUSTOMER_TYPES.DISTRIBUTOR, label: CUSTOMER_TYPE_LABELS[CUSTOMER_TYPES.DISTRIBUTOR] },
  { value: CUSTOMER_TYPES.CORPORATE, label: CUSTOMER_TYPE_LABELS[CUSTOMER_TYPES.CORPORATE] },
]

// ── SHIPMENT STATUS ─────────────────────────────────────────────────────────────

export const SHIPMENT_STATUS = {
  DRAFT: 'draft',
  ORDERED: 'ordered',
  IN_TRANSIT: 'in_transit',
  PORT_ARRIVED: 'port_arrived',
  CUSTOMS_CLEARANCE: 'customs_clearance',
  CLEARED: 'cleared',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
}

export const SHIPMENT_STATUS_LABELS = {
  [SHIPMENT_STATUS.DRAFT]: 'Draft',
  [SHIPMENT_STATUS.ORDERED]: 'Ordered',
  [SHIPMENT_STATUS.IN_TRANSIT]: 'In Transit',
  [SHIPMENT_STATUS.PORT_ARRIVED]: 'Port Arrived',
  [SHIPMENT_STATUS.CUSTOMS_CLEARANCE]: 'Customs Clearance',
  [SHIPMENT_STATUS.CLEARED]: 'Cleared',
  [SHIPMENT_STATUS.DELIVERED]: 'Delivered',
  [SHIPMENT_STATUS.CANCELLED]: 'Cancelled',
}

export const SHIPMENT_STATUS_COLORS = {
  [SHIPMENT_STATUS.DRAFT]: 'gray',
  [SHIPMENT_STATUS.ORDERED]: 'blue',
  [SHIPMENT_STATUS.IN_TRANSIT]: 'blue',
  [SHIPMENT_STATUS.PORT_ARRIVED]: 'orange',
  [SHIPMENT_STATUS.CUSTOMS_CLEARANCE]: 'orange',
  [SHIPMENT_STATUS.CLEARED]: 'green',
  [SHIPMENT_STATUS.DELIVERED]: 'green',
  [SHIPMENT_STATUS.CANCELLED]: 'red',
}

// ── PAYMENT STATUS ──────────────────────────────────────────────────────────────

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PARTIAL: 'partial',
  PAID: 'paid',
  OVERDUE: 'overdue',
}

export const PAYMENT_STATUS_LABELS = {
  [PAYMENT_STATUS.PENDING]: 'Pending',
  [PAYMENT_STATUS.PARTIAL]: 'Partial',
  [PAYMENT_STATUS.PAID]: 'Paid',
  [PAYMENT_STATUS.OVERDUE]: 'Overdue',
}

export const PAYMENT_STATUS_COLORS = {
  [PAYMENT_STATUS.PENDING]: 'orange',
  [PAYMENT_STATUS.PARTIAL]: 'blue',
  [PAYMENT_STATUS.PAID]: 'green',
  [PAYMENT_STATUS.OVERDUE]: 'red',
}

// ── CURRENCIES ──────────────────────────────────────────────────────────────────

export const CURRENCIES = {
  MVR: 'MVR',
  USD: 'USD',
  IDR: 'IDR',
  CNY: 'CNY',
  INR: 'INR',
  EUR: 'EUR',
}

export const CURRENCY_LABELS = {
  [CURRENCIES.MVR]: 'Maldivian Rufiyaa (MVR)',
  [CURRENCIES.USD]: 'US Dollar (USD)',
  [CURRENCIES.IDR]: 'Indonesian Rupiah (IDR)',
  [CURRENCIES.CNY]: 'Chinese Yuan (CNY)',
  [CURRENCIES.INR]: 'Indian Rupee (INR)',
  [CURRENCIES.EUR]: 'Euro (EUR)',
}

export const CURRENCY_OPTIONS = [
  { value: CURRENCIES.MVR, label: CURRENCY_LABELS[CURRENCIES.MVR] },
  { value: CURRENCIES.USD, label: CURRENCY_LABELS[CURRENCIES.USD] },
  { value: CURRENCIES.IDR, label: CURRENCY_LABELS[CURRENCIES.IDR] },
  { value: CURRENCIES.CNY, label: CURRENCY_LABELS[CURRENCIES.CNY] },
  { value: CURRENCIES.INR, label: CURRENCY_LABELS[CURRENCIES.INR] },
  { value: CURRENCIES.EUR, label: CURRENCY_LABELS[CURRENCIES.EUR] },
]

// ── COUNTRIES ───────────────────────────────────────────────────────────────────

export const COUNTRIES = {
  MV: 'MV', // Maldives
  ID: 'ID', // Indonesia
  CN: 'CN', // China
  IN: 'IN', // India
  TH: 'TH', // Thailand
  MY: 'MY', // Malaysia
  SG: 'SG', // Singapore
  AE: 'AE', // UAE
}

export const COUNTRY_LABELS = {
  [COUNTRIES.MV]: 'Maldives',
  [COUNTRIES.ID]: 'Indonesia',
  [COUNTRIES.CN]: 'China',
  [COUNTRIES.IN]: 'India',
  [COUNTRIES.TH]: 'Thailand',
  [COUNTRIES.MY]: 'Malaysia',
  [COUNTRIES.SG]: 'Singapore',
  [COUNTRIES.AE]: 'United Arab Emirates',
}

export const COUNTRY_OPTIONS = [
  { value: COUNTRIES.MV, label: COUNTRY_LABELS[COUNTRIES.MV] },
  { value: COUNTRIES.ID, label: COUNTRY_LABELS[COUNTRIES.ID] },
  { value: COUNTRIES.CN, label: COUNTRY_LABELS[COUNTRIES.CN] },
  { value: COUNTRIES.IN, label: COUNTRY_LABELS[COUNTRIES.IN] },
  { value: COUNTRIES.TH, label: COUNTRY_LABELS[COUNTRIES.TH] },
  { value: COUNTRIES.MY, label: COUNTRY_LABELS[COUNTRIES.MY] },
  { value: COUNTRIES.SG, label: COUNTRY_LABELS[COUNTRIES.SG] },
  { value: COUNTRIES.AE, label: COUNTRY_LABELS[COUNTRIES.AE] },
]

// ── MALDIVES ATOLLS ─────────────────────────────────────────────────────────────

export const MALDIVES_ISLANDS = [
  'Malé',
  'Hulhumalé',
  'Vilimalé',
  'Addu City',
  'Fuvahmulah',
  'Kulhudhuffushi',
  'Thinadhoo',
  'Other',
]

// ── PAYMENT METHODS ─────────────────────────────────────────────────────────────

export const PAYMENT_METHODS = {
  CASH: 'cash',
  BANK_TRANSFER: 'bank_transfer',
  CARD: 'card',
  CHEQUE: 'cheque',
  CREDIT: 'credit',
}

export const PAYMENT_METHOD_LABELS = {
  [PAYMENT_METHODS.CASH]: 'Cash',
  [PAYMENT_METHODS.BANK_TRANSFER]: 'Bank Transfer',
  [PAYMENT_METHODS.CARD]: 'Card',
  [PAYMENT_METHODS.CHEQUE]: 'Cheque',
  [PAYMENT_METHODS.CREDIT]: 'Credit',
}

export const PAYMENT_METHOD_OPTIONS = [
  { value: PAYMENT_METHODS.CASH, label: PAYMENT_METHOD_LABELS[PAYMENT_METHODS.CASH] },
  { value: PAYMENT_METHODS.BANK_TRANSFER, label: PAYMENT_METHOD_LABELS[PAYMENT_METHODS.BANK_TRANSFER] },
  { value: PAYMENT_METHODS.CARD, label: PAYMENT_METHOD_LABELS[PAYMENT_METHODS.CARD] },
  { value: PAYMENT_METHODS.CHEQUE, label: PAYMENT_METHOD_LABELS[PAYMENT_METHODS.CHEQUE] },
  { value: PAYMENT_METHODS.CREDIT, label: PAYMENT_METHOD_LABELS[PAYMENT_METHODS.CREDIT] },
]

// ── EXPENSE CATEGORIES ──────────────────────────────────────────────────────────

export const EXPENSE_CATEGORIES = [
  'Rent',
  'Utilities',
  'Salaries',
  'Marketing',
  'Transport',
  'Maintenance',
  'Insurance',
  'Office Supplies',
  'Professional Fees',
  'Other',
]

// ── FREIGHT MODES ───────────────────────────────────────────────────────────────

export const FREIGHT_MODES = {
  CBM: 'cbm',
  MANUAL: 'manual',
}

export const FREIGHT_MODE_LABELS = {
  [FREIGHT_MODES.CBM]: 'Auto (CBM-based)',
  [FREIGHT_MODES.MANUAL]: 'Manual Override',
}

// ── CONTAINER TYPES ─────────────────────────────────────────────────────────────

export const CONTAINER_TYPES = [
  '20ft',
  '40ft',
  '40ft HC', // High Cube
  'LCL', // Less than Container Load
]

// ── DATE FORMATS ────────────────────────────────────────────────────────────────

export const DATE_FORMATS = {
  DISPLAY: 'dd/MM/yyyy',
  DISPLAY_WITH_TIME: 'dd/MM/yyyy HH:mm',
  ISO: 'yyyy-MM-dd',
  MONTH_YEAR: 'MMMM yyyy',
  SHORT: 'dd MMM yyyy',
}

// ── PAGINATION ──────────────────────────────────────────────────────────────────

export const DEFAULT_PAGE_SIZE = 20
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

// ── INVENTORY THRESHOLDS ────────────────────────────────────────────────────────

export const STOCK_LEVELS = {
  OUT_OF_STOCK: 0,
  LOW_STOCK: 10,
  REORDER_LEVEL: 20,
}

// ── VALIDATION RULES ────────────────────────────────────────────────────────────

export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 8,
  MIN_CREDIT_LIMIT: 0,
  MAX_CREDIT_LIMIT: 1000000,
  MIN_MARGIN_PERCENT: 0,
  MAX_MARGIN_PERCENT: 100,
  MIN_DUTY_RATE: 0,
  MAX_DUTY_RATE: 100,
}

// ── DEFAULT VALUES ──────────────────────────────────────────────────────────────

export const DEFAULTS = {
  MARGIN_PERCENT: 35, // 35% target margin
  DUTY_RATE_DIAPERS: 15, // 15% for diapers
  DUTY_RATE_DETERGENT: 10, // 10% for detergent
  CREDIT_DAYS: 0, // Cash only by default
  EXCHANGE_RATE_USD_MVR: 15.42,
  EXCHANGE_RATE_IDR_MVR: 0.00098,
}

// ── BRANDS ──────────────────────────────────────────────────────────────────────

export const BRAND_CODES = {
  MAMYPOKO: 'MAMY',
  SOSOFT: 'SOSOFT',
}

// ── PRODUCT LINES (MAMYPOKO) ────────────────────────────────────────────────────

export const MAMYPOKO_LINES = {
  EXTRA_KERING: 'Extra Kering Pants',
  SKIN_COMFORT: 'Skin Comfort Pants',
  ROYAL_SOFT: 'Royal Soft Pants',
}

// ── DIAPER SIZES ────────────────────────────────────────────────────────────────

export const DIAPER_SIZES = ['NB', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']

// ── SOSOFT VARIANTS ─────────────────────────────────────────────────────────────

export const SOSOFT_VARIANTS = ['Pink', 'Red', 'Blue', 'Peach']

// ── PACKAGING TYPES ─────────────────────────────────────────────────────────────

export const PACKAGING_TYPES = {
  BOTTLE: 'BTL',
  POUCH: 'Pouch',
  SACHET: 'Sachet',
}

// ── REPORT TYPES ────────────────────────────────────────────────────────────────

export const REPORT_TYPES = {
  PL: 'profit_loss',
  AR_AGING: 'ar_aging',
  SHIPMENT_COST: 'shipment_cost',
  STOCK_VELOCITY: 'stock_velocity',
  INVENTORY_VALUATION: 'inventory_valuation',
  LOW_STOCK: 'low_stock',
  SALES_BY_CUSTOMER: 'sales_by_customer',
  SALES_BY_SKU: 'sales_by_sku',
  MARGIN_ANALYSIS: 'margin_analysis',
}

// ── APP CONFIG ──────────────────────────────────────────────────────────────────

export const APP_CONFIG = {
  NAME: 'SAYNOMORE',
  VERSION: '1.0.0',
  COMPANY: 'SAYNOMORE FMCG',
  TAGLINE: 'Import Management System',
  COPYRIGHT: '© 2026 SAYNOMORE. All rights reserved.',
  SUPPORT_EMAIL: 'support@saynomore.mv',
}

// ── PERMISSIONS ─────────────────────────────────────────────────────────────────

export const PERMISSIONS = {
  EDIT_MASTER_DATA: 'edit_master_data',
  APPROVE_SHIPMENTS: 'approve_shipments',
  EDIT_PRICES: 'edit_prices',
  DELETE_SALES: 'delete_sales',
  VIEW_REPORTS: 'view_reports',
  MANAGE_USERS: 'manage_users',
  CREATE_SALES: 'create_sales',
}

// ── TOAST DURATIONS ─────────────────────────────────────────────────────────────

export const TOAST_DURATION = {
  SHORT: 2000,
  MEDIUM: 4000,
  LONG: 6000,
}

// ── ANIMATION DURATIONS ─────────────────────────────────────────────────────────

export const ANIMATION_DURATION = {
  FAST: 150,
  BASE: 200,
  SLOW: 300,
  SPRING: 400,
}

// ── BREAKPOINTS (Tailwind defaults) ─────────────────────────────────────────────

export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
}
