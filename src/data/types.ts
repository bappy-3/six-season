/**
 * Domain types for the demonstration marketplace.
 * Every record in src/data is fictional sample content.
 */

export type CategorySlug =
  | "jute-handicrafts"
  | "apparel-textiles"
  | "leather-products"
  | "home-lifestyle"
  | "food-agriculture"
  | "industrial-products";

export interface Category {
  slug: CategorySlug;
  name: string;
  summary: string;
  subcategories: string[];
  image: string;
}

export const supplierTypes = ["Manufacturer", "Trading company", "Manufacturer & trading"] as const;
export type SupplierType = (typeof supplierTypes)[number];

export const supplierLocations = [
  "Dhaka",
  "Chattogram",
  "Narayanganj",
  "Gazipur",
  "Khulna",
  "Sylhet",
] as const;
export type SupplierLocation = (typeof supplierLocations)[number];

/** "demo-verified" is an illustrative state only. No real checks have been carried out. */
export type VerificationStatus = "demo-verified" | "under-review" | "unverified" | "suspended";

export interface Supplier {
  id: string;
  slug: string;
  name: string;
  type: SupplierType;
  location: SupplierLocation;
  area: string;
  established: number;
  employees: string;
  categories: CategorySlug[];
  mainProducts: string[];
  tagline: string;
  about: string;
  capabilities: string[];
  monthlyCapacity: string;
  factorySize: string;
  productionLines: string;
  qualityProcess: string[];
  exportMarkets: string[];
  exportShare: number;
  portOfLoading: string;
  paymentTerms: string[];
  incoterms: string[];
  languages: string[];
  responseTime: string;
  contact: { name: string; role: string };
  status: VerificationStatus;
  cover: string;
  gallery: string[];
}

export type ProductStatus = "published" | "pending" | "draft" | "rejected";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  subcategory: string;
  supplierId: string;
  images: string[];
  summary: string;
  description: string;
  /** Indicative FOB unit price in US dollars. */
  priceMin: number;
  priceMax: number;
  unit: string;
  moq: number;
  leadTimeDays: [number, number];
  materials: string[];
  specs: { label: string; value: string }[];
  customization: string[];
  packaging: string;
  monthlyCapacity: number;
  sampleLeadDays: number;
  listedOn: string;
  /** Sample popularity score used for the "Most viewed" sort. */
  views: number;
  featured?: boolean;
  status: ProductStatus;
}

export type InquiryStatus = "new" | "in-discussion" | "quoted" | "closed";

export interface Message {
  from: "buyer" | "supplier";
  body: string;
  sentAt: string;
}

export interface Inquiry {
  id: string;
  supplierId: string;
  productId?: string;
  subject: string;
  quantity?: number;
  unit?: string;
  buyer: { name: string; company: string; country: string; email: string };
  status: InquiryStatus;
  createdAt: string;
  messages: Message[];
  /** True for records belonging to the demonstration buyer account. */
  mine?: boolean;
}

export type RfqStatus = "open" | "matching" | "quoted" | "closed";

export interface Quote {
  supplierId: string;
  unitPrice: number;
  leadTimeDays: number;
  note: string;
  receivedAt: string;
}

export interface Rfq {
  id: string;
  productName: string;
  category: CategorySlug;
  specifications: string;
  quantity: number;
  unit: string;
  destination: string;
  targetPrice?: number;
  customization: string;
  deliveryDate: string;
  contact: { name: string; company: string; email: string; phone?: string };
  status: RfqStatus;
  createdAt: string;
  quotes: Quote[];
  /** True for records belonging to the demonstration buyer account. */
  mine?: boolean;
}

export interface BuyerProfile {
  name: string;
  role: string;
  company: string;
  country: string;
  city: string;
  email: string;
  phone: string;
  businessType: string;
  annualVolume: string;
  interests: CategorySlug[];
  about: string;
}

export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface SupplierApplication {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  businessType: string;
  categories: CategorySlug[];
  exportMarkets: string[];
  submittedAt: string;
  status: ApplicationStatus;
}
