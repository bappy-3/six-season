"use client";

/**
 * Client-side state for the demonstration. Visitor actions are layered over the
 * sample data and kept in localStorage. Nothing is sent to a server.
 */
import { useMemo, useSyncExternalStore } from "react";
import { demoBuyer, seedApplications, seedInquiries, seedRfqs } from "@/data/activity";
import { products as seedProducts } from "@/data/products";
import { suppliers as seedSuppliers } from "@/data/suppliers";
import type {
  BuyerProfile,
  CategorySlug,
  Inquiry,
  InquiryStatus,
  Product,
  Quote,
  Rfq,
  RfqStatus,
  Supplier,
  SupplierApplication,
} from "@/data/types";

export interface DemoState {
  version: 1;
  savedIds: string[];
  inquiries: Inquiry[];
  rfqs: Rfq[];
  applications: SupplierApplication[];
  /** Listings created in the supplier center. */
  addedProducts: Product[];
  productPatches: Record<string, Partial<Product>>;
  removedProductIds: string[];
  supplierPatches: Record<string, Partial<Supplier>>;
  /** Extra subcategories added in the admin area. */
  addedSubcategories: Partial<Record<CategorySlug, string[]>>;
  buyer: BuyerProfile;
}

const STORAGE_KEY = "ms6-demo-state";

const initialState: DemoState = {
  version: 1,
  savedIds: ["prd-001", "prd-019", "prd-014"],
  inquiries: seedInquiries,
  rfqs: seedRfqs,
  applications: seedApplications,
  addedProducts: [],
  productPatches: {},
  removedProductIds: [],
  supplierPatches: {},
  addedSubcategories: {},
  buyer: demoBuyer,
};

let state: DemoState = initialState;
let loaded = false;
const listeners = new Set<() => void>();

function read(): DemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    if (parsed.version !== 1) return initialState;
    return { ...initialState, ...parsed };
  } catch {
    // Storage can be unavailable or hold invalid data; fall back to the sample data.
    return initialState;
  }
}

function ensureLoaded() {
  if (!loaded && typeof window !== "undefined") {
    state = read();
    loaded = true;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function update(recipe: (current: DemoState) => DemoState) {
  ensureLoaded();
  state = recipe(state);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The demo still works in memory when storage is blocked or full.
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    state = read();
    emit();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  ensureLoaded();
  return state;
}

const getServerSnapshot = () => initialState;

export function useDemoState(): DemoState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const noopSubscribe = () => () => {};

/** False during server rendering and hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/* ---------- Derived records ---------- */

export function mergeProducts(s: DemoState): Product[] {
  const removed = new Set(s.removedProductIds);
  return [...s.addedProducts, ...seedProducts]
    .filter((p) => !removed.has(p.id))
    .map((p) => (s.productPatches[p.id] ? { ...p, ...s.productPatches[p.id] } : p));
}

export function mergeSuppliers(s: DemoState): Supplier[] {
  return seedSuppliers.map((x) => (s.supplierPatches[x.id] ? { ...x, ...s.supplierPatches[x.id] } : x));
}

/** All listings, including drafts and items awaiting review. */
export function useAllProducts(): Product[] {
  const { addedProducts, productPatches, removedProductIds } = useDemoState();
  return useMemo(
    () => mergeProducts({ ...initialState, addedProducts, productPatches, removedProductIds }),
    [addedProducts, productPatches, removedProductIds],
  );
}

export function useAllSuppliers(): Supplier[] {
  const { supplierPatches } = useDemoState();
  return useMemo(() => mergeSuppliers({ ...initialState, supplierPatches }), [supplierPatches]);
}

/** What buyers can see: published listings from suppliers that are not suspended. */
export function usePublicProducts(): Product[] {
  const all = useAllProducts();
  const suppliers = useAllSuppliers();
  return useMemo(() => {
    const hidden = new Set(suppliers.filter((s) => s.status === "suspended").map((s) => s.id));
    return all.filter((p) => p.status === "published" && !hidden.has(p.supplierId));
  }, [all, suppliers]);
}

export function usePublicSuppliers(): Supplier[] {
  const suppliers = useAllSuppliers();
  return useMemo(() => suppliers.filter((s) => s.status !== "suspended"), [suppliers]);
}

/* ---------- Actions ---------- */

function nextId(prefix: string, ids: string[], floor: number): string {
  const highest = ids.reduce((max, id) => Math.max(max, Number(id.split("-")[1]) || 0), floor);
  return `${prefix}-${highest + 1}`;
}

export const demoActions = {
  toggleSaved(productId: string) {
    update((s) => ({
      ...s,
      savedIds: s.savedIds.includes(productId)
        ? s.savedIds.filter((id) => id !== productId)
        : [productId, ...s.savedIds],
    }));
  },

  addInquiry(input: Omit<Inquiry, "id" | "status" | "createdAt" | "messages" | "mine"> & { message: string }): string {
    ensureLoaded();
    const id = nextId("INQ", state.inquiries.map((i) => i.id), 2000);
    const createdAt = new Date().toISOString();
    const { message, ...rest } = input;
    update((s) => ({
      ...s,
      inquiries: [
        {
          ...rest,
          id,
          status: "new",
          createdAt,
          mine: true,
          messages: [{ from: "buyer", body: message, sentAt: createdAt }],
        },
        ...s.inquiries,
      ],
    }));
    return id;
  },

  setInquiryStatus(id: string, status: InquiryStatus) {
    update((s) => ({ ...s, inquiries: s.inquiries.map((i) => (i.id === id ? { ...i, status } : i)) }));
  },

  replyToInquiry(id: string, from: "buyer" | "supplier", body: string) {
    const sentAt = new Date().toISOString();
    update((s) => ({
      ...s,
      inquiries: s.inquiries.map((i) => {
        if (i.id !== id) return i;
        const status = from === "supplier" && i.status === "new" ? "in-discussion" : i.status;
        return { ...i, status, messages: [...i.messages, { from, body, sentAt }] };
      }),
    }));
  },

  addRfq(input: Omit<Rfq, "id" | "status" | "createdAt" | "quotes" | "mine">): string {
    ensureLoaded();
    const id = nextId("RFQ", state.rfqs.map((r) => r.id), 1100);
    update((s) => ({
      ...s,
      rfqs: [{ ...input, id, status: "open", createdAt: new Date().toISOString(), quotes: [], mine: true }, ...s.rfqs],
    }));
    return id;
  },

  setRfqStatus(id: string, status: RfqStatus) {
    update((s) => ({ ...s, rfqs: s.rfqs.map((r) => (r.id === id ? { ...r, status } : r)) }));
  },

  /** Adds or replaces a supplier's quote on a request. */
  addQuote(rfqId: string, quote: Omit<Quote, "receivedAt">) {
    const receivedAt = new Date().toISOString();
    update((s) => ({
      ...s,
      rfqs: s.rfqs.map((r) => {
        if (r.id !== rfqId || r.status === "closed") return r;
        const others = r.quotes.filter((q) => q.supplierId !== quote.supplierId);
        return { ...r, status: "quoted", quotes: [...others, { ...quote, receivedAt }] };
      }),
    }));
  },

  addApplication(input: Omit<SupplierApplication, "id" | "status" | "submittedAt">): string {
    ensureLoaded();
    const id = nextId("APP", state.applications.map((a) => a.id), 300);
    update((s) => ({
      ...s,
      applications: [
        { ...input, id, status: "pending", submittedAt: new Date().toISOString() },
        ...s.applications,
      ],
    }));
    return id;
  },

  setApplicationStatus(id: string, status: SupplierApplication["status"]) {
    update((s) => ({ ...s, applications: s.applications.map((a) => (a.id === id ? { ...a, status } : a)) }));
  },

  addProduct(product: Omit<Product, "id" | "slug" | "views" | "listedOn">): string {
    ensureLoaded();
    const all = mergeProducts(state);
    // Deleted ids stay reserved, or a new listing would inherit the deletion.
    const id = nextId("prd", [...all.map((p) => p.id), ...state.removedProductIds], 100);
    const base =
      product.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "listing";
    const taken = new Set(all.map((p) => p.slug));
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    update((s) => ({
      ...s,
      addedProducts: [
        { ...product, id, slug, views: 0, listedOn: new Date().toISOString().slice(0, 10) },
        ...s.addedProducts,
      ],
    }));
    return id;
  },

  updateProduct(id: string, patch: Partial<Product>) {
    update((s) => ({ ...s, productPatches: { ...s.productPatches, [id]: { ...s.productPatches[id], ...patch } } }));
  },

  removeProduct(id: string) {
    update((s) => ({
      ...s,
      removedProductIds: [...s.removedProductIds, id],
      savedIds: s.savedIds.filter((x) => x !== id),
    }));
  },

  updateSupplier(id: string, patch: Partial<Supplier>) {
    update((s) => ({ ...s, supplierPatches: { ...s.supplierPatches, [id]: { ...s.supplierPatches[id], ...patch } } }));
  },

  addSubcategory(category: CategorySlug, name: string) {
    update((s) => ({
      ...s,
      addedSubcategories: {
        ...s.addedSubcategories,
        [category]: [...(s.addedSubcategories[category] ?? []), name],
      },
    }));
  },

  removeSubcategory(category: CategorySlug, name: string) {
    update((s) => ({
      ...s,
      addedSubcategories: {
        ...s.addedSubcategories,
        [category]: (s.addedSubcategories[category] ?? []).filter((x) => x !== name),
      },
    }));
  },

  updateBuyer(patch: Partial<BuyerProfile>) {
    update((s) => ({ ...s, buyer: { ...s.buyer, ...patch } }));
  },

  /** Forgets everything stored in this browser, so the current sample data applies. */
  reset() {
    state = initialState;
    loaded = true;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing was persisted if storage is blocked.
    }
    emit();
  },
};
