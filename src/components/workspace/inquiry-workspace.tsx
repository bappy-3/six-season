"use client";

import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { demoSupplierId } from "@/data/activity";
import type { Inquiry, InquiryStatus, Product, Supplier } from "@/data/types";
import { cn } from "@/lib/cn";
import { demoActions, useAllProducts, useAllSuppliers, useDemoState } from "@/lib/demo-store";
import { formatDate, formatQuantity } from "@/lib/format";
import { inquiryStatuses, Segmented, StatusBadge } from "./ui";

type Side = "buyer" | "supplier";
type Filter = InquiryStatus | "all";

/** Inquiry list and conversation, used from both sides of the marketplace. */
export function InquiryWorkspace({ side }: { side: Side }) {
  const { inquiries } = useDemoState();
  const products = useAllProducts();
  const suppliers = useAllSuppliers();
  const requested = useSearchParams().get("id") ?? undefined;
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<string>();
  /* On narrow screens the conversation replaces the list. */
  const [reading, setReading] = useState(Boolean(requested));

  const mine = inquiries
    .filter((i) => (side === "buyer" ? i.mine : i.supplierId === demoSupplierId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const shown = filter === "all" ? mine : mine.filter((i) => i.status === filter);
  const activeId = selected ?? requested;
  const active = shown.find((i) => i.id === activeId) ?? shown[0];

  const counterpart = (i: Inquiry) =>
    side === "buyer" ? (suppliers.find((s) => s.id === i.supplierId)?.name ?? "Supplier") : i.buyer.company;

  return (
    <>
      <div className={cn("mb-3", reading && "max-lg:hidden")}>
        <Segmented<Filter>
          label="Filter by status"
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setSelected(undefined);
          }}
          options={[
            { value: "all", label: "All", count: mine.length },
            ...(Object.keys(inquiryStatuses) as InquiryStatus[]).map((status) => ({
              value: status,
              label: inquiryStatuses[status].label,
              count: mine.filter((i) => i.status === status).length,
            })),
          ]}
        />
      </div>

      {!active ? (
        <EmptyState
          icon={MessageSquare}
          title={mine.length ? "No inquiries with this status" : "No inquiries yet"}
          description={
            side === "buyer"
              ? "Open a product or supplier profile and send an inquiry. It will appear here."
              : "Inquiries buyers send from your profile or products appear here."
          }
        >
          <ButtonLink href={side === "buyer" ? "/products" : "/supplier/products"}>
            {side === "buyer" ? "Browse products" : "Manage products"}
          </ButtonLink>
        </EmptyState>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[19rem_minmax(0,1fr)]">
          <ul aria-label="Inquiries" className={cn("overflow-hidden rounded-md border border-grey-200 bg-white", reading && "max-lg:hidden")}>
            {shown.map((inquiry) => (
              <li key={inquiry.id} className="border-b border-grey-100 last:border-0">
                <button
                  type="button"
                  aria-current={inquiry.id === active.id ? "true" : undefined}
                  onClick={() => {
                    setSelected(inquiry.id);
                    setReading(true);
                    window.scrollTo({ top: 0 });
                  }}
                  className={cn(
                    "block w-full border-l-3 px-3 py-3 text-left hover:bg-grey-50",
                    inquiry.id === active.id ? "border-l-red-700 lg:bg-grey-50" : "border-l-transparent",
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-sm font-semibold text-grey-600">{counterpart(inquiry)}</span>
                    <span className="tabular shrink-0 text-xs text-grey-500">{formatDate(inquiry.createdAt)}</span>
                  </span>
                  <span className="mt-0.5 block truncate font-bold">{inquiry.subject}</span>
                  <span className="mt-1.5 flex items-center justify-between gap-2">
                    <StatusBadge status={inquiryStatuses[inquiry.status]} />
                    <span className="tabular text-xs text-grey-500">{inquiry.id}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className={cn(!reading && "max-lg:hidden")}>
            <Button variant="ghost" onClick={() => setReading(false)} className="mb-2 lg:hidden">
              <ArrowLeft className="size-4" aria-hidden="true" />
              All inquiries
            </Button>
            <Conversation
              key={active.id}
              side={side}
              inquiry={active}
              product={products.find((p) => p.id === active.productId)}
              supplier={suppliers.find((s) => s.id === active.supplierId)}
              onStatusChange={() => {
                // Keep the conversation open even if it leaves the current filter.
                setFilter("all");
                setSelected(active.id);
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}

function Conversation({
  side,
  inquiry,
  product,
  supplier,
  onStatusChange,
}: {
  side: Side;
  inquiry: Inquiry;
  product?: Product;
  supplier?: Supplier;
  onStatusChange: () => void;
}) {
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string>();
  const toast = useToast();
  const closed = inquiry.status === "closed";

  function send(event: FormEvent) {
    event.preventDefault();
    if (reply.trim().length < 2) {
      setError("Write a message before sending.");
      return;
    }
    demoActions.replyToInquiry(inquiry.id, side, reply.trim());
    setReply("");
    setError(undefined);
    onStatusChange();
    toast({ title: "Reply added", description: "Saved in this browser. Nothing was sent." });
  }

  function setStatus(status: InquiryStatus) {
    onStatusChange();
    demoActions.setInquiryStatus(inquiry.id, status);
    toast({ title: `Marked ${inquiryStatuses[status].label.toLowerCase()}`, description: inquiry.id });
  }

  return (
    <article aria-label={inquiry.subject} className="rounded-md border border-grey-200 bg-white">
      <header className="border-b border-grey-200 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold">{inquiry.subject}</h2>
            <p className="text-sm text-grey-600">
              {side === "buyer" ? (
                supplier ? (
                  <>
                    To{" "}
                    <Link href={`/suppliers/${supplier.slug}`} className="font-semibold text-green-700 hover:underline">
                      {supplier.name}
                    </Link>
                  </>
                ) : null
              ) : (
                <>
                  From {inquiry.buyer.name}, {inquiry.buyer.company}, {inquiry.buyer.country}
                </>
              )}
            </p>
          </div>
          {side === "supplier" ? (
            <Field label="Status" className="w-44">
              {(c) => (
                <Select {...c} value={inquiry.status} onChange={(e) => setStatus(e.target.value as InquiryStatus)}>
                  {(Object.keys(inquiryStatuses) as InquiryStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {inquiryStatuses[s].label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          ) : (
            <div className="flex items-center gap-2">
              <StatusBadge status={inquiryStatuses[inquiry.status]} />
              <Button variant="outline" size="sm" onClick={() => setStatus(closed ? "in-discussion" : "closed")}>
                {closed ? "Reopen" : "Close inquiry"}
              </Button>
            </div>
          )}
        </div>
        {product ? (
          <Link href={`/products/${product.slug}`} className="mt-3 flex items-center gap-3 rounded-sm border border-grey-200 p-2 hover:border-grey-400">
            <Image src={product.images[0] ?? ""} alt="" width={64} height={48} className="h-12 w-16 rounded-xs object-cover" />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{product.name}</span>
              {inquiry.quantity ? (
                <span className="tabular block text-sm text-grey-500">
                  Requested: {formatQuantity(inquiry.quantity, inquiry.unit ?? product.unit)}
                </span>
              ) : null}
            </span>
          </Link>
        ) : null}
      </header>

      <ol aria-label="Messages" className="flex flex-col gap-3 bg-grey-25 p-4">
        {inquiry.messages.map((message, i) => {
          const own = message.from === side;
          const author =
            message.from === "buyer" ? `${inquiry.buyer.name} (buyer)` : `${supplier?.name ?? "Supplier"} (supplier)`;
          return (
            <li key={`${message.sentAt}-${i}`} className={cn("max-w-[85%]", own ? "self-end" : "self-start")}>
              <p className={cn("text-xs text-grey-500", own && "text-right")}>
                {own ? "You" : author}, {formatDate(message.sentAt)}
              </p>
              <p
                className={cn(
                  "mt-0.5 rounded-md border p-3 whitespace-pre-line",
                  own ? "border-green-200 bg-green-50" : "border-grey-200 bg-white",
                )}
              >
                {message.body}
              </p>
            </li>
          );
        })}
      </ol>

      {closed ? (
        <p className="border-t border-grey-200 p-4 text-grey-500">This inquiry is closed. Reopen it to reply.</p>
      ) : (
        <form onSubmit={send} noValidate className="border-t border-grey-200 p-4">
          <Field label="Your reply" error={error}>
            {(c) => <Textarea {...c} rows={3} value={reply} onChange={(e) => setReply(e.target.value)} />}
          </Field>
          <Button type="submit" variant="secondary" className="mt-3">
            <Send className="size-4" aria-hidden="true" />
            Send reply
          </Button>
        </form>
      )}
    </article>
  );
}
