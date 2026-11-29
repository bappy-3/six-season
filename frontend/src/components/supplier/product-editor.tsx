"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { getCategory } from "@/data/categories";
import { products as seedProducts } from "@/data/products";
import type { Product, ProductStatus, Supplier } from "@/data/types";
import { quantityUnits } from "@/data/units";
import { cn } from "@/lib/cn";
import { demoActions } from "@/lib/demo-store";
import { useCategories } from "@/lib/use-categories";
import { useForm } from "@/lib/use-form";
import { all, minLength, notBelow, positiveDecimal, required, toNumber, wholeNumber } from "@/lib/validation";

const MAX_PHOTOS = 4;

const lines = (text: string) => text.split("\n").map((x) => x.trim()).filter(Boolean);

/** "Label: value" lines become specification rows. */
function parseSpecs(text: string): Product["specs"] {
  return lines(text).map((line) => {
    const colon = line.indexOf(":");
    return colon < 0
      ? { label: "Detail", value: line }
      : { label: line.slice(0, colon).trim() || "Detail", value: line.slice(colon + 1).trim() };
  });
}

export function ProductEditor({
  supplier,
  product,
  open,
  onClose,
}: {
  supplier: Supplier;
  /** Omitted when adding a new listing. */
  product?: Product;
  open: boolean;
  onClose: () => void;
}) {
  const formId = useId();
  return open ? (
    <EditorForm key={product?.id ?? "new"} formId={formId} supplier={supplier} product={product} onClose={onClose} />
  ) : null;
}

function EditorForm({
  formId,
  supplier,
  product,
  onClose,
}: {
  formId: string;
  supplier: Supplier;
  product?: Product;
  onClose: () => void;
}) {
  const toast = useToast();
  const categories = useCategories();
  const initial = {
    name: product?.name ?? "",
    category: (product?.category ?? supplier.categories[0] ?? "") as string,
    subcategory: product?.subcategory ?? "",
    summary: product?.summary ?? "",
    description: product?.description ?? "",
    priceMin: product ? String(product.priceMin) : "",
    priceMax: product ? String(product.priceMax) : "",
    unit: product?.unit ?? "piece",
    moq: product ? String(product.moq) : "",
    leadMin: product ? String(product.leadTimeDays[0]) : "",
    leadMax: product ? String(product.leadTimeDays[1]) : "",
    materials: product?.materials.join("\n") ?? "",
    customization: product?.customization.join("\n") ?? "",
    specs: product?.specs.map((s) => `${s.label}: ${s.value}`).join("\n") ?? "",
    packaging: product?.packaging ?? "",
    images: product?.images.join("|") ?? "",
  };

  const [form, formRef] = useForm(initial, {
    name: minLength(3, "Enter a product name of at least 3 characters."),
    category: required("Choose a category."),
    subcategory: required("Choose a product group."),
    summary: minLength(20, "Write a summary of at least 20 characters."),
    priceMin: all(required("Enter the lowest unit price."), positiveDecimal("Enter a price such as 1.25.")),
    priceMax: all(required("Enter the highest unit price."), positiveDecimal("Enter a price such as 2.50."), notBelow("priceMin")),
    moq: all(required("Enter the minimum order quantity."), wholeNumber("Enter a whole number of 1 or more.")),
    leadMin: all(required("Enter the shortest lead time."), wholeNumber("Enter a number of days.")),
    leadMax: all(required("Enter the longest lead time."), wholeNumber("Enter a number of days."), notBelow("leadMin")),
    materials: required("List at least one material."),
    images: required("Choose at least one photo."),
  });
  const v = form.values;

  const category = categories.find((c) => c.slug === v.category);
  const chosen = v.images.split("|").filter(Boolean);
  const library = [
    ...new Set([
      ...(product?.images ?? []),
      ...seedProducts.filter((p) => p.category === v.category).flatMap((p) => p.images),
    ]),
  ];

  function save(status?: ProductStatus) {
    if (!form.validate()) return;
    const data = {
      name: v.name.trim(),
      category: getCategory(v.category)!.slug,
      subcategory: v.subcategory,
      summary: v.summary.trim(),
      description: v.description.trim() || v.summary.trim(),
      priceMin: Number(v.priceMin),
      priceMax: Number(v.priceMax),
      unit: v.unit,
      moq: toNumber(v.moq),
      leadTimeDays: [toNumber(v.leadMin), toNumber(v.leadMax)] as [number, number],
      materials: lines(v.materials),
      customization: lines(v.customization),
      specs: parseSpecs(v.specs),
      packaging: v.packaging.trim() || "To be agreed with the buyer",
      images: chosen,
    };
    if (product) {
      demoActions.updateProduct(product.id, { ...data, ...(status ? { status } : {}) });
      toast({ title: status === "pending" ? "Submitted for review" : "Listing saved", description: data.name });
    } else {
      demoActions.addProduct({
        ...data,
        supplierId: supplier.id,
        monthlyCapacity: data.moq * 20,
        sampleLeadDays: 10,
        status: status ?? "draft",
      });
      toast({
        title: status === "pending" ? "Submitted for review" : "Draft saved",
        description: data.name,
        action: status === "pending" ? { label: "Open the admin demo", href: "/admin/products" } : undefined,
      });
    }
    onClose();
  }

  const needsReview = !product || product.status === "draft" || product.status === "rejected";

  return (
    <Dialog
      open
      onClose={onClose}
      title={product ? "Edit listing" : "Add product"}
      description={
        product?.status === "published"
          ? "In this demo, changes to a published listing appear in the marketplace at once."
          : "Listings go public after review in the admin demo."
      }
      className="w-[min(52rem,calc(100vw-1rem))]"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          {needsReview ? (
            <>
              <Button variant="outline" onClick={() => save(product ? undefined : "draft")}>
                Save draft
              </Button>
              <Button variant="secondary" onClick={() => save("pending")}>
                Submit for review
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => save()}>
              Save changes
            </Button>
          )}
        </>
      }
    >
      <form
        id={formId}
        ref={formRef}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save(needsReview ? "pending" : undefined);
        }}
        className="grid gap-4 sm:grid-cols-6"
      >
        <Field label="Product name" required error={form.errors.name} className="sm:col-span-6">
          {(c) => <Input {...c} {...form.bind("name")} />}
        </Field>
        <Field label="Category" required error={form.errors.category} className="sm:col-span-3">
          {(c) => (
            <Select
              {...c}
              name="category"
              value={v.category}
              onChange={(e) => {
                form.set("category", e.target.value);
                form.set("subcategory", "");
                form.set("images", "");
              }}
            >
              {categories.map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Product group" required error={form.errors.subcategory} className="sm:col-span-3">
          {(c) => (
            <Select {...c} {...form.bind("subcategory")}>
              <option value="">Select a group</option>
              {category?.subcategories.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Summary" required error={form.errors.summary} className="sm:col-span-6" hint="Shown on cards and at the top of the listing.">
          {(c) => <Textarea {...c} {...form.bind("summary")} rows={2} />}
        </Field>
        <Field label="Description" optional className="sm:col-span-6">
          {(c) => <Textarea {...c} {...form.bind("description")} rows={3} />}
        </Field>
        <Field label="Lowest price (US$)" required error={form.errors.priceMin} className="sm:col-span-2">
          {(c) => <Input {...c} {...form.bind("priceMin")} inputMode="decimal" />}
        </Field>
        <Field label="Highest price (US$)" required error={form.errors.priceMax} className="sm:col-span-2">
          {(c) => <Input {...c} {...form.bind("priceMax")} inputMode="decimal" />}
        </Field>
        <Field label="Unit" className="sm:col-span-2">
          {(c) => (
            <Select {...c} {...form.bind("unit")}>
              {quantityUnits.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Minimum order" required error={form.errors.moq} className="sm:col-span-2">
          {(c) => <Input {...c} {...form.bind("moq")} inputMode="numeric" />}
        </Field>
        <Field label="Lead time from (days)" required error={form.errors.leadMin} className="sm:col-span-2">
          {(c) => <Input {...c} {...form.bind("leadMin")} inputMode="numeric" />}
        </Field>
        <Field label="Lead time to (days)" required error={form.errors.leadMax} className="sm:col-span-2">
          {(c) => <Input {...c} {...form.bind("leadMax")} inputMode="numeric" />}
        </Field>
        <Field label="Materials" required error={form.errors.materials} className="sm:col-span-3" hint="One per line.">
          {(c) => <Textarea {...c} {...form.bind("materials")} rows={3} />}
        </Field>
        <Field label="Customisation" optional className="sm:col-span-3" hint="One per line.">
          {(c) => <Textarea {...c} {...form.bind("customization")} rows={3} />}
        </Field>
        <Field label="Specifications" optional className="sm:col-span-3" hint="One per line, as Label: value.">
          {(c) => <Textarea {...c} {...form.bind("specs")} rows={3} placeholder="Size: 40 × 35 cm" />}
        </Field>
        <Field label="Packaging" optional className="sm:col-span-3">
          {(c) => <Textarea {...c} {...form.bind("packaging")} rows={3} />}
        </Field>
        <fieldset className="sm:col-span-6" aria-describedby={form.errors.images ? `${formId}-photos` : undefined}>
          <legend className="text-sm font-semibold text-grey-700">
            Photos from the sample library (up to {MAX_PHOTOS})<span className="ml-0.5 text-red-700" aria-hidden="true">*</span>
          </legend>
          <ul className="mt-1.5 grid max-h-56 grid-cols-3 gap-2 overflow-y-auto p-0.5 sm:grid-cols-6">
            {library.map((image, i) => {
              const position = chosen.indexOf(image);
              const selected = position >= 0;
              return (
                <li key={image}>
                  <button
                    type="button"
                    name={i === 0 ? "images" : undefined}
                    aria-pressed={selected}
                    aria-label={`Photo ${i + 1}`}
                    disabled={!selected && chosen.length >= MAX_PHOTOS}
                    onClick={() =>
                      form.set(
                        "images",
                        (selected ? chosen.filter((x) => x !== image) : [...chosen, image]).join("|"),
                      )
                    }
                    className={cn(
                      "relative block aspect-4/3 w-full overflow-hidden rounded-sm border-2 disabled:opacity-40",
                      selected ? "border-green-700" : "border-transparent",
                    )}
                  >
                    <Image src={image} alt="" fill sizes="8rem" className="object-cover" />
                    {selected ? (
                      <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-green-700 text-white">
                        <Check className="size-3.5" aria-hidden="true" />
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
          {form.errors.images ? (
            <p id={`${formId}-photos`} className="mt-1 text-sm font-medium text-red-700">
              {form.errors.images}
            </p>
          ) : null}
        </fieldset>
      </form>
    </Dialog>
  );
}
