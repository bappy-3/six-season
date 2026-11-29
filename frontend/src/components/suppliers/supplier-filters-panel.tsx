"use client";

import { useId } from "react";
import { verificationLabels } from "@/components/market/status-badge";
import { FilterGroup } from "@/components/ui/filter-group";
import { Checkbox, Radio } from "@/components/ui/form";
import { categories } from "@/data/categories";
import { supplierLocations, type Product, type Supplier } from "@/data/types";
import { filterableStatuses } from "@/lib/product-filters";
import { capabilityOptions, filterSuppliers, hasCapability, type SupplierFilters } from "@/lib/supplier-filters";

interface Props {
  suppliers: Supplier[];
  products: Product[];
  filters: SupplierFilters;
  onChange: (patch: Partial<SupplierFilters>) => void;
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function SupplierFiltersPanel({ suppliers, products, filters, onChange }: Props) {
  const name = useId();
  const forCategory = filterSuppliers(suppliers, products, filters, "category");
  const forLocation = filterSuppliers(suppliers, products, filters, "locations");
  const forCapability = filterSuppliers(suppliers, products, filters, "capabilities");
  const forStatus = filterSuppliers(suppliers, products, filters, "statuses");

  return (
    <div>
      <FilterGroup title="Category">
        <Radio
          name={`${name}-category`}
          label="All categories"
          count={forCategory.length}
          checked={!filters.category}
          onChange={() => onChange({ category: "" })}
        />
        {categories.map((c) => (
          <Radio
            key={c.slug}
            name={`${name}-category`}
            label={c.name}
            count={forCategory.filter((s) => s.categories.includes(c.slug)).length}
            checked={filters.category === c.slug}
            onChange={() => onChange({ category: c.slug })}
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Location">
        {supplierLocations.map((location) => (
          <Checkbox
            key={location}
            label={location}
            count={forLocation.filter((s) => s.location === location).length}
            checked={filters.locations.includes(location)}
            onChange={() => onChange({ locations: toggle(filters.locations, location) })}
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Capability">
        {capabilityOptions.map((option) => (
          <Checkbox
            key={option.value}
            label={option.label}
            count={forCapability.filter((s) => hasCapability(s, option.value)).length}
            checked={filters.capabilities.includes(option.value)}
            onChange={() => onChange({ capabilities: toggle(filters.capabilities, option.value) })}
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Supplier status">
        {filterableStatuses.map((status) => (
          <Checkbox
            key={status}
            label={verificationLabels[status]}
            count={forStatus.filter((s) => s.status === status).length}
            checked={filters.statuses.includes(status)}
            onChange={() => onChange({ statuses: toggle(filters.statuses, status) })}
          />
        ))}
        <p className="mt-1 text-xs text-grey-500">Statuses are illustrative. No supplier has been checked.</p>
      </FilterGroup>
    </div>
  );
}
