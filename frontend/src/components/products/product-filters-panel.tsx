"use client";

import { useId } from "react";
import { FilterGroup } from "@/components/ui/filter-group";
import { Checkbox, Radio } from "@/components/ui/form";
import { verificationLabels } from "@/components/market/status-badge";
import { supplierLocations, type Product, type Supplier } from "@/data/types";
import { formatNumber } from "@/lib/format";
import { filterProducts, filterableStatuses, moqOptions, type ProductFilters } from "@/lib/product-filters";
import { useCategories } from "@/lib/use-categories";

interface Props {
  products: Product[];
  suppliers: Map<string, Supplier>;
  filters: ProductFilters;
  onChange: (patch: Partial<ProductFilters>) => void;
}

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

/** Filter controls, shared by the desktop sidebar and the mobile drawer. */
export function ProductFiltersPanel({ products, suppliers, filters, onChange }: Props) {
  // Radio groups need distinct names because the panel can be rendered twice.
  const name = useId();
  const categories = useCategories();
  // Each count shows how many results choosing that option would give.
  const forCategory = filterProducts(products, suppliers, filters, "category");
  const forLocation = filterProducts(products, suppliers, filters, "locations");
  const forMoq = filterProducts(products, suppliers, filters, "maxMoq");
  const forStatus = filterProducts(products, suppliers, filters, "statuses");
  const selected = categories.find((c) => c.slug === filters.category);

  return (
    <div>
      <FilterGroup title="Category">
        <Radio
          name={`${name}-category`}
          label="All categories"
          count={forCategory.length}
          checked={!filters.category}
          onChange={() => onChange({ category: "", sub: "" })}
        />
        {categories.map((c) => (
          <div key={c.slug}>
            <Radio
              name={`${name}-category`}
              label={c.name}
              count={forCategory.filter((p) => p.category === c.slug).length}
              checked={filters.category === c.slug}
              onChange={() => onChange({ category: c.slug, sub: "" })}
            />
            {selected?.slug === c.slug ? (
              <div role="group" aria-label={`${c.name} subcategories`} className="ml-6 border-l border-grey-200 pl-3">
                <Radio
                  name={`${name}-sub`}
                  label="All"
                  checked={!filters.sub}
                  onChange={() => onChange({ sub: "" })}
                />
                {c.subcategories.map((sub) => (
                  <Radio
                    key={sub}
                    name={`${name}-sub`}
                    label={sub}
                    count={forCategory.filter((p) => p.category === c.slug && p.subcategory === sub).length}
                    checked={filters.sub === sub}
                    onChange={() => onChange({ sub })}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </FilterGroup>

      <FilterGroup title="Supplier location">
        {supplierLocations.map((location) => (
          <Checkbox
            key={location}
            label={location}
            count={forLocation.filter((p) => suppliers.get(p.supplierId)?.location === location).length}
            checked={filters.locations.includes(location)}
            onChange={() => onChange({ locations: toggle(filters.locations, location) })}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Minimum order quantity">
        <Radio name={`${name}-moq`} label="Any quantity" checked={!filters.maxMoq} onChange={() => onChange({ maxMoq: 0 })} />
        {moqOptions.map((value) => (
          <Radio
            key={value}
            name={`${name}-moq`}
            label={`Up to ${formatNumber(value)} units`}
            count={forMoq.filter((p) => p.moq <= value).length}
            checked={filters.maxMoq === value}
            onChange={() => onChange({ maxMoq: value })}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Supplier status">
        {filterableStatuses.map((status) => (
          <Checkbox
            key={status}
            label={verificationLabels[status]}
            count={forStatus.filter((p) => suppliers.get(p.supplierId)?.status === status).length}
            checked={filters.statuses.includes(status)}
            onChange={() => onChange({ statuses: toggle(filters.statuses, status) })}
          />
        ))}
        <p className="mt-1 text-xs text-grey-500">Statuses are illustrative. No supplier has been checked.</p>
      </FilterGroup>
    </div>
  );
}
